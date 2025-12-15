const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // อ่านค่า MONGO_URI จากไฟล์ .env (เดี๋ยวเราค่อยสร้างไฟล์ .env ทีหลัง)
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1); // ปิดโปรแกรมทันทีถ้าต่อ DB ไม่ได้
  }
};

module.exports = connectDB;