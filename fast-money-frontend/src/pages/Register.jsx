import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../App.css'; 

export default function Register() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, type: '', title: '', message: '' });

  // 🔵 ธีมสีน้ำเงินเข้ม
  useEffect(() => {
    const originalBackground = document.body.style.background;
    document.body.style.background = 'linear-gradient(135deg, #1565c0 0%, #42a5f5 100%)';
    return () => {
      document.body.style.background = originalBackground;
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // --- Validation Logic ---
    if (formData.password.length < 6) {
      showModal('error', 'รหัสผ่านสั้นเกินไป', 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showModal('error', 'รหัสผ่านไม่ตรงกัน', 'กรุณากรอกรหัสผ่านทั้งสองช่องให้ตรงกัน');
      return;
    }

    setLoading(true);

    try {
      // สร้าง Payload ใหม่ (ตัด confirmPassword ทิ้งตรงนี้)
      const payload = {
        username: formData.username,
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password
      };

      const res = await api.post('/auth/register', payload);
      
      if (res.data.success) {
        showModal('success', 'สมัครสมาชิกสำเร็จ! 🎉', `ยินดีต้อนรับคุณ ${formData.fullName}\nบัญชีของคุณพร้อมใช้งานแล้ว`);
      }
    } catch (err) {
      // ดึงข้อความ Error จาก Backend
      const errorMsg = err.response?.data?.message || 'การสมัครสมาชิกล้มเหลว';
      
      console.log("Error Register:", errorMsg); // 🟢 Log ดูว่า Backend ส่งอะไรมาแน่

      // แปลงเป็นตัวพิมพ์เล็กเพื่อให้เช็คง่าย
      const lowerMsg = errorMsg.toLowerCase();

      if (lowerMsg.includes('username')) {
        showModal('error', 'ชื่อผู้ใช้ซ้ำ', 'Username นี้มีคนใช้แล้ว กรุณาเปลี่ยนใหม่');
      } else if (lowerMsg.includes('email')) { // 🟢 เพิ่มการดักจับ Email
        showModal('error', 'อีเมลซ้ำ', 'อีเมลนี้มีบัญชีอยู่แล้ว กรุณาใช้อีเมลอื่น หรือลองกด "เข้าสู่ระบบ"');
      } else if (lowerMsg.includes('exists')) { // กรณี Backend ส่งมาแค่ User already exists
        showModal('error', 'มีบัญชีนี้อยู่แล้ว', 'ชื่อผู้ใช้ หรือ อีเมล อาจจะซ้ำกับในระบบ');
      } else {
        showModal('error', 'เกิดข้อผิดพลาด', errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const showModal = (type, title, message) => setModal({ show: true, type, title, message });
  const closeModal = () => {
    setModal({ ...modal, show: false });
    if (modal.type === 'success') navigate('/login');
  };

  // --- Inline Styles ---
  const passwordWrapper = { position: 'relative', display: 'flex', alignItems: 'center' };
  const toggleBtn = {
      position: 'absolute', right: '15px', background: 'none', border: 'none',
      cursor: 'pointer', fontSize: '1.2rem', padding: 0
  };
  const modalOverlay = {
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
  };
  const modalContent = {
      background: 'white', padding: '30px', borderRadius: '20px',
      width: '90%', maxWidth: '350px', textAlign: 'center',
      boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
      animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  };

  return (
    <div className="auth-container">
      <div className="auth-card register-mode">
        
        {/* 🖼️ ส่วนซ้าย: Branding */}
        <div className="auth-visual">
            <div style={{ fontSize: '5rem', marginBottom: '20px' }}>🚀</div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 'bold', margin: '0 0 10px 0' }}>เปิดบัญชีใหม่</h1>
            <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>Start your journey with us</p>
            <p style={{ fontSize: '0.9rem', opacity: 0.7, marginTop: '20px', maxWidth: '300px' }}>
                สมัครวันนี้ รับสิทธิพิเศษมากมาย จัดการการเงินของคุณได้ง่ายๆ เพียงปลายนิ้ว
            </p>
            <div style={{ position: 'absolute', width: '200px', height: '200px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', top: '-50px', left: '-50px' }}></div>
            <div style={{ position: 'absolute', width: '120px', height: '120px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', bottom: '40px', right: '-20px' }}></div>
        </div>

        {/* 📝 ส่วนขวา: Register Form */}
        <div className="auth-form-section">
            <div className="auth-header">
                <div style={{fontSize: '3rem', marginBottom: '10px', display: 'inline-block'}}>📝</div>
                <h1 className="auth-title">ลงทะเบียน</h1>
                <p className="auth-subtitle">กรอกข้อมูลเพื่อสร้างบัญชี</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
            
            {/* 1. ชื่อ-นามสกุล (เต็มความกว้าง) */}
            <div className="form-group col-span-full">
                <label className="form-label">ชื่อ - นามสกุลจริง</label>
                <input 
                    className="form-input" type="text" name="fullName" 
                    onChange={handleChange} required 
                    placeholder="เช่น สมชาย ใจดี"
                />
            </div>

            {/* 2. อีเมล (เต็มความกว้าง) */}
            <div className="form-group col-span-full">
                <label className="form-label">อีเมล</label>
                <input 
                    className="form-input" type="email" name="email" 
                    onChange={handleChange} required 
                    placeholder="name@example.com"
                />
            </div>

            {/* 3. Username (อยู่ใต้อีเมล - เต็มความกว้าง) */}
            <div className="form-group col-span-full">
                <label className="form-label">Username (สำหรับเข้าสู่ระบบ)</label>
                <input 
                    className="form-input" type="text" name="username" 
                    onChange={handleChange} required 
                    placeholder="Ex: somchai99 (ภาษาอังกฤษ)"
                />
            </div>

            {/* 4. Password (แบ่งครึ่งซ้ายบนจอคอม) */}
            <div className="form-group">
                <label className="form-label">รหัสผ่าน</label>
                <div style={passwordWrapper}>
                <input 
                    className="form-input" 
                    type={showPassword ? "text" : "password"} 
                    name="password" 
                    onChange={handleChange} required 
                    placeholder="6 ตัวอักษรขึ้นไป"
                />
                <button type="button" style={toggleBtn} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? '👁️' : '🙈'}
                </button>
                </div>
            </div>

            {/* 5. Confirm Password (แบ่งครึ่งขวาบนจอคอม) */}
            <div className="form-group">
                <label className="form-label">ยืนยันรหัสผ่าน</label>
                <input 
                    className="form-input" type="password" name="confirmPassword" 
                    onChange={handleChange} required 
                    placeholder="กรอกอีกครั้ง"
                />
            </div>

            {/* ปุ่ม Register */}
            <div className="col-span-full">
                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? '⏳ กำลังประมวลผล...' : 'ลงทะเบียน'}
                </button>
                
                <div style={{textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#666'}}>
                    มีบัญชีอยู่แล้ว? <span style={{color: '#0d47a1', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline'}} onClick={() => navigate('/login')}>เข้าสู่ระบบ</span>
                </div>
            </div>

            </form>
        </div>
      </div>

      {modal.show && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <div style={{fontSize: '3rem', marginBottom: '10px'}}>{modal.type === 'success' ? '🎉' : '⚠️'}</div>
            <h2 style={{margin: '0 0 10px 0', color: '#333'}}>{modal.title}</h2>
            <p style={{color: '#666', whiteSpace: 'pre-line'}}>{modal.message}</p>
            <button 
                style={{
                    padding: '10px 25px', borderRadius: '20px', border: 'none', width: '100%', marginTop: '20px',
                    background: modal.type === 'success' ? '#2e7d32' : '#c62828',
                    color: 'white', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer'
                }} 
                onClick={closeModal}
            >
                ตกลง
            </button>
          </div>
        </div>
      )}
      <style>{`@keyframes popIn { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }`}</style>
    </div>
  );
}