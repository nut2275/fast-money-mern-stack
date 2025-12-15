const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  
  // เพิ่ม field นี้ (เพื่อให้รู้ว่าโอนหาใคร)
  relatedAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' }, 

  type: { 
    type: String, 
    enum: ['DEPOSIT', 'WITHDRAW', 'TRANSFER_IN', 'TRANSFER_OUT', 'LOAN_DISBURSEMENT', 'LOAN_REPAYMENT'], 
    required: true 
  },
  amount: { type: Number, required: true },
  balanceSnapshot: { type: Number, required: true },
  
  status: { 
    type: String, 
    enum: ['PENDING', 'COMPLETED', 'SUCCESS', 'FAILED'], 
    default: 'COMPLETED'
  },
  
  description: { type: String },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);