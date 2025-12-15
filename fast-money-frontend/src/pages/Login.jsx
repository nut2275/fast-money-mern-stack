import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../App.css';

export default function Login() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, type: '', title: '', message: '' });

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
    setLoading(true);

    try {
      const res = await api.post('/auth/login', formData);
      
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userId', res.data.user.id);
        localStorage.setItem('username', res.data.user.username);
        localStorage.setItem('fullName', res.data.user.fullName);
        
        showModal('success', 'เข้าสู่ระบบสำเร็จ! 🎉', 'กำลังพาคุณไปที่หน้าหลัก...');
        
        setTimeout(() => {
            navigate('/dashboard');
        }, 1500);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
      showModal('error', 'เข้าสู่ระบบไม่สำเร็จ', errorMsg);
      setLoading(false);
    }
  };

  const showModal = (type, title, message) => setModal({ show: true, type, title, message });
  const closeModal = () => {
    setModal({ ...modal, show: false });
    if (modal.type === 'success') navigate('/dashboard');
  };

  // Styles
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
      {/* 🔵 เพิ่ม class 'login-mode' เพื่อเปิดใช้ Split Layout บนจอคอม */}
      <div className="auth-card login-mode">
        
        {/* 🖼️ ส่วนซ้าย: Branding (โชว์เฉพาะจอคอม) */}
        <div className="auth-visual">
            <div style={{ fontSize: '5rem', marginBottom: '20px' }}>🏦</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0 0 10px 0' }}>Fast Money</h1>
            <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>Banking for the Future</p>
            <p style={{ fontSize: '0.9rem', opacity: 0.7, marginTop: '20px', maxWidth: '300px' }}>
                จัดการธุรกรรมทางการเงินของคุณได้อย่างรวดเร็ว ปลอดภัย และตรวจสอบได้ทุกขั้นตอน
            </p>
            {/* ลูกเล่นวงกลมตกแต่ง */}
            <div className="visual-circle" style={{ width: '150px', height: '150px', top: '-20px', left: '-20px' }}></div>
            <div className="visual-circle" style={{ width: '100px', height: '100px', bottom: '20px', right: '20px' }}></div>
        </div>

        {/* 📝 ส่วนขวา: Login Form */}
        <div className="auth-form-section">
            <div className="auth-header">
                <div style={{fontSize: '3rem', marginBottom: '10px', display: 'inline-block'}}>🔐</div>
                <h1 className="auth-title">ยินดีต้อนรับกลับมา</h1>
                <p className="auth-subtitle">เข้าสู่ระบบเพื่อใช้งาน</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
            
            <div className="form-group col-span-full">
                <label className="form-label">Username</label>
                <input 
                    className="form-input" type="text" name="username" 
                    value={formData.username} onChange={handleChange} required 
                    placeholder="กรอกชื่อผู้ใช้ของคุณ"
                />
            </div>
            
            <div className="form-group col-span-full">
                <label className="form-label">รหัสผ่าน</label>
                <div style={passwordWrapper}>
                <input 
                    className="form-input" 
                    type={showPassword ? "text" : "password"} 
                    name="password" 
                    value={formData.password} onChange={handleChange} required 
                    placeholder="กรอกรหัสผ่าน"
                />
                <button type="button" style={toggleBtn} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? '👁️' : '🙈'}
                </button>
                </div>
            </div>

            <div className="col-span-full">
                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? '⏳ กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
                </button>

                <div style={{textAlign: 'center', marginTop: '25px', fontSize: '0.9rem', color: '#666'}}>
                    ยังไม่มีบัญชี? <span style={{color: '#0d47a1', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline'}} onClick={() => navigate('/register')}>ลงทะเบียนที่นี่</span>
                </div>
            </div>

            </form>
        </div>

      </div>

      {modal.show && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <div style={{fontSize: '3rem', marginBottom: '10px'}}>
                {modal.type === 'success' ? '🔓' : '🔒'}
            </div>
            <h2 style={{margin: '0 0 10px 0', color: '#333'}}>{modal.title}</h2>
            <p style={{color: '#666', whiteSpace: 'pre-line'}}>{modal.message}</p>
            {modal.type !== 'success' && (
                <button 
                    style={{
                        padding: '10px 25px', borderRadius: '20px', border: 'none', width: '100%', marginTop: '20px',
                        background: '#c62828', color: 'white', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer'
                    }} 
                    onClick={closeModal}
                >
                    ลองใหม่
                </button>
            )}
          </div>
        </div>
      )}
       <style>{`@keyframes popIn { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }`}</style>
    </div>
  );
}