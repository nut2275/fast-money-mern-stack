const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
// router.get('/me', ...); // อันนี้อาจจะไม่ต้องใช้แล้ว เพราะตอน Login เราส่งข้อมูลครบแล้ว

module.exports = router;