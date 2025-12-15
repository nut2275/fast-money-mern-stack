const Loan = require('../models/Loan');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

// 1. ขอสินเชื่อ
exports.requestLoan = async (req, res) => {
  try {
    const { userId, amount, termMonths, interestRate, monthlyPayment } = req.body;

    // กฎ: ถ้ายอดกู้ <= 50,000 อนุมัติทันที
    const status = amount <= 50000 ? 'APPROVED' : 'PENDING';

    // คำนวณยอดหนี้ทั้งหมด (เงินต้น + ดอกเบี้ย)
    const rate = interestRate / 100;
    const totalInterest = amount * rate * (termMonths / 12);
    const totalRepayment = amount + totalInterest;

    const newLoan = new Loan({
      userId,
      amount,
      termMonths,
      interestRate,
      monthlyPayment,
      remainingBalance: totalRepayment, // ยอดหนี้คงเหลือเริ่มต้น
      status
    });

    await newLoan.save();

    // ถ้าอนุมัติทันที -> โอนเงินเข้าบัญชีด้วย
    if (status === 'APPROVED') {
      const account = await Account.findOne({ userId });
      if (account) {
        account.balance += amount * 100; // แปลงบาทเป็นสตางค์
        await account.save();

        // บันทึก Transaction (เงินเข้า)
        await Transaction.create({
          userId,
          accountId: account._id,        // ✅ ต้องมี field นี้
          type: 'LOAN_DISBURSEMENT',
          amount: amount * 100,
          status: 'COMPLETED',           // ✅ ใช้ตัวใหญ่ ตาม Model
          balanceSnapshot: account.balance // ✅ ชื่อ field ถูกต้อง
        });
      }
    }

    res.status(201).json({ success: true, loan: newLoan });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. ดึงรายการสินเชื่อของฉัน
exports.getMyLoans = async (req, res) => {
  try {
    const loans = await Loan.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json({ success: true, data: loans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. จ่ายคืนสินเชื่อ
exports.repayLoan = async (req, res) => {
  try {
    const { userId, loanId } = req.body;

    // หาข้อมูลสินเชื่อ
    const loan = await Loan.findById(loanId);
    if (!loan) return res.status(404).json({ message: 'ไม่พบรายการสินเชื่อ' });
    if (loan.status === 'PAID') return res.status(400).json({ message: 'สินเชื่อนี้จ่ายหมดแล้ว' });

    // หาข้อมูลบัญชี
    const account = await Account.findOne({ userId });
    
    // ยอดหนี้ที่ต้องจ่าย (แปลงเป็นสตางค์)
    const repaymentAmountSatang = loan.remainingBalance * 100; 

    // เช็คเงินพอไหม
    if (account.balance < repaymentAmountSatang) {
      return res.status(400).json({ message: `ยอดเงินในบัญชีไม่พอ (ต้องการ ฿${loan.remainingBalance.toLocaleString()})` });
    }

    // ตัดเงินในบัญชี
    account.balance -= repaymentAmountSatang;
    await account.save();

    // อัปเดตสถานะสินเชื่อ
    loan.status = 'PAID';
    loan.remainingBalance = 0; // หนี้เหลือ 0
    await loan.save();

    // บันทึก Transaction (เงินออก/จ่ายหนี้)
    await Transaction.create({
      userId,
      accountId: account._id,          // ✅ ต้องมี field นี้
      type: 'LOAN_REPAYMENT', 
      amount: repaymentAmountSatang,
      status: 'COMPLETED',             // ✅ ใช้ตัวใหญ่ ตาม Model
      balanceSnapshot: account.balance // ✅ ชื่อ field ถูกต้อง
    });

    res.json({ success: true, message: 'ชำระสินเชื่อเรียบร้อยแล้ว' });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};