# 🏦 Fast Money - Banking Application

**Fast Money** คือเว็บแอปพลิเคชันจำลองระบบธนาคาร (Banking Simulation) แบบ Full-Stack ที่พัฒนาด้วย **MERN Stack** โปรเจกต์นี้มุ่งเน้นการจัดการธุรกรรมทางการเงินที่มีความถูกต้องแม่นยำสูง (High Precision) และประสบการณ์ผู้ใช้งาน (UX) ที่ลื่นไหลรองรับทุกอุปกรณ์

## 🚀 ฟีเจอร์เด่น (Key Features)

* **🔐 ระบบสมาชิก (Authentication):**
    * สมัครสมาชิก (Register) และเข้าสู่ระบบ (Login)
    * ตรวจสอบความถูกต้องของข้อมูล (Validation) แบบ Real-time เช่น เช็ค Username/Email ซ้ำ
* **💸 ธุรกรรมทางการเงิน (Transactions):**
    * **ฝาก / ถอน / โอนเงิน** ครบวงจร
    * **Double Confirmation:** ระบบตรวจสอบชื่อบัญชีปลายทางก่อนโอน และ Popup ยืนยันเพื่อป้องกันความผิดพลาด
    * **ACID Transactions:** ใช้ MongoDB Session & Transaction เพื่อรับประกันว่าข้อมูลการเงินจะถูกต้อง 100% (ไม่มีเงินหายระหว่างทาง)
* **📱 Responsive Design:**
    * **Split Screen Layout:** หน้าจอ Login/Register แบ่งครึ่งสวยงามเมื่อเปิดบน Desktop
    * รองรับการใช้งานบนมือถือ (Mobile First)
* **🎨 UX/UI:**
    * Dashboard แสดงยอดเงินและรายการเดินบัญชีล่าสุด (Statement)
    * ระบบ Copy เลขบัญชีอัตโนมัติ
    * Loading State & Modal Feedback แจ้งเตือนทุกการกระทำ

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

**Frontend:**
* React.js (Vite)
* React Router DOM
* Axios
* CSS3 (Custom Responsive Layout)

**Backend:**
* Node.js & Express.js
* MongoDB & Mongoose (with Transactions)
* CORS & Dotenv

## 📦 การติดตั้งและรันโปรเจกต์ (Installation)

โปรเจกต์นี้แบ่งเป็น 2 ส่วนคือ `frontend` และ `backend` ต้องรันควบคู่กัน

### 1. Clone โปรเจกต์
```bash
git clone [https://github.com/nut2275/fast-money-mern-stack.git](https://github.com/nut2275/fast-money-mern-stack.git)
cd FastMoney-Project