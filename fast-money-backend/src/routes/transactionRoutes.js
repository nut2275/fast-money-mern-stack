// src/routes/transactionRoutes.js
const express = require('express');
const router = express.Router();
const { 
  depositMoney, 
  withdrawMoney, 
  transferMoney, 
  getTransactions, 
  getAccountInfo,
  getAccountOwner
} = require('../controllers/transactionController');

router.post('/deposit', depositMoney);
router.post('/withdraw', withdrawMoney);
router.post('/transfer', transferMoney);
router.get('/:userId', getTransactions);
router.get('/account/:userId', getAccountInfo); // <--- เพิ่มบรรทัดนี้
// ตัวอย่างการเพิ่ม Route
router.get('/account-owner/:accountNumber', getAccountOwner);

module.exports = router;