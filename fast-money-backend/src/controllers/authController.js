const User = require('../models/User');
const Account = require('../models/Account');
const mongoose = require('mongoose');

// --- 1. Register (สมัครแบบง่าย) ---
exports.register = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { username, password, email, fullName } = req.body;

    // 🟢 แก้ไข: เช็ค Username ก่อน
    const usernameExists = await User.findOne({ username }).session(session);
    if (usernameExists) {
      throw new Error('Username already exists'); // ส่งข้อความที่มีคำว่า Username
    }

    // 🟢 แก้ไข: เช็ค Email ทีหลัง
    const emailExists = await User.findOne({ email }).session(session);
    if (emailExists) {
      throw new Error('Email already exists'); // ส่งข้อความที่มีคำว่า Email
    }

    // 1. สร้าง User
    const user = await User.create([{
      username,
      email,
      fullName,
      password: password 
    }], { session });

    // 2. สร้าง Account (Wallet)
    const accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();

    await Account.create([{
      userId: user[0]._id,
      accountNumber: accountNumber,
      balance: 0,
      status: 'ACTIVE'
    }], { session });

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: 'สมัครสมาชิกสำเร็จ',
      user: user[0]
    });

  } catch (error) {
    await session.abortTransaction();
    // ส่ง Error Message กลับไปให้ Frontend
    res.status(400).json({ success: false, message: error.message });
  } finally {
    session.endSession();
  }
};

// --- 2. Login (เช็คแบบบ้านๆ) ---
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // หา User ที่ชื่อตรง และ รหัสผ่านตรง (เช็คดิบๆ)
    const user = await User.findOne({ username, password });

    if (!user) {
      return res.status(401).json({ success: false, message: 'username หรือ password ไม่ถูกต้อง' });
    }

    // หาเลขบัญชีมาด้วย จะได้เอาไปโชว์
    const account = await Account.findOne({ userId: user._id });

    // Login สำเร็จ ส่ง ID กลับไปให้ Frontend จำไว้
    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        fullName: user.fullName,
        accountNumber: account ? account.accountNumber : null,
        balance: account ? account.balance : 0
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};