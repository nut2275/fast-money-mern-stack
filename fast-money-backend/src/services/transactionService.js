const mongoose = require('mongoose');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

// ฟังก์ชันฝากเงิน
exports.deposit = async (userId, amount) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const amountInSatang = Math.round(amount * 100); // แปลงเป็นสตางค์

    // 1. อัปเดตยอดเงิน
    const account = await Account.findOneAndUpdate(
      { userId: userId },
      { $inc: { balance: amountInSatang } },
      { new: true, session }
    );

    if (!account) throw new Error('ไม่พบบัญชีผู้ใช้');

    // 2. สร้างประวัติ
    await Transaction.create([{
      userId: userId,              // <--- ✅ เพิ่มบรรทัดนี้
      accountId: account._id,
      type: 'DEPOSIT',
      amount: amountInSatang,
      balanceSnapshot: account.balance,
      status: 'SUCCESS',           // (ตรวจสอบ Model ว่าใช้ SUCCESS หรือ COMPLETED)
      description: 'ฝากเงินเข้าบัญชี'
    }], { session });

    await session.commitTransaction();
    return account;

  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// ฟังก์ชันถอนเงิน
exports.withdraw = async (userId, amount) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const amountInSatang = Math.round(amount * 100);

    // 1. เช็คเงินก่อน
    const checkAccount = await Account.findOne({ userId }).session(session);
    if (!checkAccount) throw new Error('ไม่พบบัญชี');
    if (checkAccount.balance < amountInSatang) throw new Error('ยอดเงินไม่พอ');

    // 2. ตัดเงิน
    const account = await Account.findOneAndUpdate(
      { userId: userId },
      { $inc: { balance: -amountInSatang } },
      { new: true, session }
    );

    // 3. สร้างประวัติ
    await Transaction.create([{
      userId: userId,              // <--- ✅ เพิ่มบรรทัดนี้
      accountId: account._id,
      type: 'WITHDRAW',
      amount: amountInSatang,
      balanceSnapshot: account.balance,
      status: 'SUCCESS',
      description: 'ถอนเงินออกจากบัญชี'
    }], { session });

    await session.commitTransaction();
    return account;

  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// ฟังก์ชันโอนเงิน
exports.transfer = async (senderUserId, targetAccountNumber, amount) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const amountInSatang = Math.round(amount * 100);

    // 1. หาคนโอน + ตัดเงิน
    const senderAccount = await Account.findOne({ userId: senderUserId }).session(session);
    if (!senderAccount || senderAccount.balance < amountInSatang) {
      throw new Error('ยอดเงินไม่พอ หรือไม่พบบัญชี');
    }

    // 2. หาคนรับ
    const receiverAccount = await Account.findOne({ accountNumber: targetAccountNumber }).session(session);
    if (!receiverAccount) throw new Error('เลขบัญชีปลายทางไม่ถูกต้อง');
    if (senderAccount.accountNumber === targetAccountNumber) throw new Error('ไม่สามารถโอนให้ตัวเองได้');

    // 3. ดำเนินการตัด/เพิ่มยอด
    const updatedSender = await Account.findByIdAndUpdate(senderAccount._id, 
      { $inc: { balance: -amountInSatang } }, 
      { new: true, session }
    );

    await Account.findByIdAndUpdate(receiverAccount._id, 
      { $inc: { balance: amountInSatang } }, 
      { session }
    );

    // 4. สร้างประวัติ (2 ขา)
    
    // 4.1 ขาคนโอน (Transfer Out)
    await Transaction.create([{
      userId: senderUserId,        // <--- ✅ เพิ่ม userId ของผู้โอน
      accountId: senderAccount._id,
      type: 'TRANSFER_OUT',
      amount: amountInSatang,
      balanceSnapshot: updatedSender.balance,
      relatedAccountId: receiverAccount._id,
      status: 'SUCCESS',
      description: `โอนเงินไปหา ${receiverAccount.accountNumber}`
    }], { session });

    // 4.2 ขาคนรับ (Transfer In)
    await Transaction.create([{
      userId: receiverAccount.userId, // <--- ✅ เพิ่ม userId ของผู้รับ (ดึงจาก Account ผู้รับ)
      accountId: receiverAccount._id,
      type: 'TRANSFER_IN',
      amount: amountInSatang,
      balanceSnapshot: receiverAccount.balance + amountInSatang,
      relatedAccountId: senderAccount._id,
      status: 'SUCCESS',
      description: `ได้รับเงินโอนจาก ${senderAccount.accountNumber}`
    }], { session });

    await session.commitTransaction();
    return updatedSender;

  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};