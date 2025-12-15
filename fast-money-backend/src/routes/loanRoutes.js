const express = require('express');
const router = express.Router();
const { requestLoan, getMyLoans, repayLoan } = require('../controllers/loanController');

router.post('/request', requestLoan);
router.get('/:userId', getMyLoans);   // <--- API ดูรายการหนี้
router.post('/repay', repayLoan);     // <--- API จ่ายหนี้

module.exports = router;