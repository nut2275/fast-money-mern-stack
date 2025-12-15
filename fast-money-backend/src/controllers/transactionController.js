const transactionService = require('../services/transactionService');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const User = require('../models/User');

exports.depositMoney = async (req, res) => {
  try {
    const { userId, amount } = req.body;
    const account = await transactionService.deposit(userId, amount);
    res.json({ success: true, balance: account.balance, message: 'ฝากเงินสำเร็จ' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.withdrawMoney = async (req, res) => {
  try {
    const { userId, amount } = req.body;
    const account = await transactionService.withdraw(userId, amount);
    res.json({ success: true, balance: account.balance, message: 'ถอนเงินสำเร็จ' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.transferMoney = async (req, res) => {
  try {
    const { userId, targetAccountNumber, amount } = req.body;
    const account = await transactionService.transfer(userId, targetAccountNumber, amount);
    res.json({ success: true, balance: account.balance, message: 'โอนเงินสำเร็จ' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ดึงประวัติธุรกรรม (Statement)
exports.getTransactions = async (req, res) => {
  try {
    const { userId } = req.params; // รับ userId มาจาก URL เช่น /transactions/:userId
    
    const account = await Account.findOne({ userId });
    if (!account) return res.status(404).json({ message: 'ไม่พบบัญชี' });

    const transactions = await Transaction.find({ accountId: account._id })
      .sort({ createdAt: -1 }) // ใหม่สุดขึ้นก่อน
      .limit(20); // เอาแค่ 20 รายการล่าสุด

    res.json({ success: true, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAccountInfo = async (req, res) => {
  try {
    const { userId } = req.params;
    const account = await Account.findOne({ userId });
    
    if (!account) {
      return res.status(404).json({ success: false, message: 'ไม่พบบัญชี' });
    }

    res.json({
      success: true,
      balance: account.balance,
      accountNumber: account.accountNumber
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};





// เช็คชื่อเจ้าของบัญชีจากเลขบัญชี
exports.getAccountOwner = async (req, res) => {
  try {
    const { accountNumber } = req.params;

    // 1. หาบัญชีจากเลขบัญชี
    const account = await Account.findOne({ accountNumber });
    if (!account) {
      return res.status(404).json({ success: false, message: 'ไม่พบเลขบัญชีนี้ในระบบ' });
    }

    // 2. หาข้อมูล User เจ้าของบัญชี
    const user = await User.findById(account.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'ไม่พบข้อมูลผู้ใช้งาน' });
    }

    // 3. ส่งชื่อจริงกลับไป
    res.json({
      success: true,
      accountNumber: account.accountNumber,
      fullName: user.fullName // ส่งชื่อจริงกลับไป
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};