const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
    // หน่วยสตางค์
  },
  termMonths: {
    type: Number,
    required: true // 12, 24, 36 เดือน
  },
  interestRate: {
    type: Number,
    required: true // เช่น 15% ต่อปี
  },
  monthlyPayment: {
    type: Number,
    required: true // ยอดที่ต้องจ่ายต่อเดือน
  },
  remainingBalance: { 
    type: Number, 
    required: true 
    // ยอดหนี้คงเหลือ (ลดลงเรื่อยๆ เมื่อจ่าย) - อันนี้เพิ่มให้ สำคัญตอนจ่ายคืน
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED', 'CLOSED', 'PAID'], // CLOSED คือผ่อนหมดแล้ว
    default: 'PENDING'
  },
  // approvedBy: ... ลบทิ้งครับ ไม่ต้องใช้แล้ว
  requestDate: {
    type: Date,
    default: Date.now
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Loan', loanSchema);