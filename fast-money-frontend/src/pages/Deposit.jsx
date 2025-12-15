import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Deposit() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert('กรุณาระบุจำนวนเงินให้ถูกต้อง');
      return;
    }

    const userId = localStorage.getItem('userId');
    setLoading(true);

    try {
      const res = await api.post('/transactions/deposit', {
        userId,
        amount: parseFloat(amount)
      });

      if (res.data.success) {
        // ใช้ setTimeout นิดนึงเพื่อให้ loading state หายไปก่อน alert
        setTimeout(() => {
            alert(`🎉 ฝากเงินสำเร็จ!\nยอดเงิน ฿${parseFloat(amount).toLocaleString()} เข้าบัญชีแล้ว`);
            navigate('/dashboard');
        }, 100);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการฝากเงิน');
    } finally {
      setLoading(false);
    }
  };

  const addAmount = (value) => {
    setAmount((prev) => {
      const current = parseFloat(prev) || 0;
      return (current + value).toString();
    });
  };

  // --- Styles (ปรับปรุงใหม่) ---
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center', // จัดกึ่งกลางแนวตั้ง (สำหรับจอคอม)
      minHeight: '100vh',   // ความสูงเต็มจอ
      padding: '40px 20px', // เพิ่ม padding รอบๆ กันชิดขอบจอเล็ก
      background: 'linear-gradient(135deg, #f0f2f5 0%, #e8eaf6 100%)', // พื้นหลังมีมิติขึ้นเล็กน้อย
      fontFamily: "'Segoe UI', sans-serif, Helvetica, Arial",
      boxSizing: 'border-box'
    },
    card: {
      background: '#ffffff',
      padding: '45px 40px', // เพิ่ม padding ภายในให้ดูโปร่งขึ้น
      borderRadius: '24px',
      boxShadow: '0 15px 35px rgba(0,0,0,0.08)', // เงาชัดขึ้นให้ลอยเด่นบนจอคอม
      width: '100%',
      maxWidth: '520px', // ขยายความกว้างสูงสุดเล็กน้อยให้เหมาะกับจอคอม
      boxSizing: 'border-box',
      transition: 'transform 0.3s ease', // เพิ่มลูกเล่นอนิเมชั่นเล็กน้อย
    },
    header: {
      textAlign: 'center',
      marginBottom: '35px'
    },
    iconBox: {
      width: '65px',
      height: '65px',
      borderRadius: '50%',
      background: '#e8f5e9',
      color: '#2e7d32',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '2rem',
      margin: '0 auto 15px auto',
      boxShadow: '0 4px 10px rgba(46, 125, 50, 0.1)'
    },
    title: {
      fontSize: '1.8rem',
      fontWeight: '800', // ตัวหนาขึ้นอีกนิด
      color: '#1565c0', // ใช้สีน้ำเงินเข้มโทนเดียวกับ Dashboard เพื่อความ unified
      margin: 0
    },
    subTitle: {
        color: '#78909c',
        marginTop: '8px',
        fontSize: '0.95rem',
        fontWeight: '500'
    },
    inputGroup: {
      marginBottom: '30px'
    },
    label: {
      display: 'block',
      marginBottom: '12px',
      color: '#455a64',
      fontWeight: '700',
      fontSize: '1rem'
    },
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center'
    },
    currencySymbol: {
        position: 'absolute',
        left: '20px',
        fontSize: '1.5rem',
        color: '#2e7d32',
        fontWeight: 'bold',
        zIndex: 1
    },
    input: {
      width: '100%',
      padding: '15px 20px 15px 50px', // เว้นที่ให้สัญลักษณ์ ฿
      borderRadius: '16px',
      border: '2px solid #eceff1',
      fontSize: '1.8rem',
      fontWeight: 'bold',
      textAlign: 'right', // ชิดขวาเพื่อให้ตัวเลขตรงกัน
      color: '#2e7d32',
      outline: 'none',
      background: '#fcfdfe',
      transition: 'all 0.2s',
      boxSizing: 'border-box'
    },
    quickBtnGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '15px',
      justifyContent: 'center',
      flexWrap: 'wrap' // เผื่อจอเล็กมากๆ ให้ปุ่มตบลงมาได้
    },
    quickBtn: {
      background: 'white',
      border: '1px solid #c8e6c9',
      color: '#2e7d32',
      padding: '10px 18px',
      borderRadius: '25px',
      cursor: 'pointer',
      fontSize: '0.95rem',
      fontWeight: '700',
      transition: 'all 0.2s',
      boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
    },
    btnConfirm: {
      width: '100%',
      padding: '16px',
      borderRadius: '16px',
      border: 'none',
      background: 'linear-gradient(to right, #2e7d32, #43a047)', // ไล่สีปุ่มให้ดูสวยขึ้น
      color: 'white',
      fontSize: '1.15rem',
      fontWeight: '800',
      cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: '25px',
      boxShadow: '0 8px 20px rgba(46, 125, 50, 0.25)',
      opacity: loading ? 0.8 : 1,
      transition: 'transform 0.2s'
    },
    btnCancel: {
      width: '100%',
      padding: '15px',
      background: 'transparent',
      border: 'none',
      color: '#90a4ae',
      fontSize: '1rem',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '12px',
      transition: 'color 0.2s'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.iconBox}>📥</div>
          <h1 style={styles.title}>ฝากเงินเข้าบัญชี</h1>
          <p style={styles.subTitle}>กรุณาระบุยอดเงินที่ต้องการฝาก</p>
        </div>

        <form onSubmit={handleDeposit}>
          
          {/* ช่องกรอกเงิน */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>จำนวนเงิน (บาท)</label>
            <div style={styles.inputWrapper}>
                {/* เพิ่มสัญลักษณ์ ฿ ด้านหน้า */}
                <span style={styles.currencySymbol}>฿</span>
                <input 
                style={styles.input} 
                type="number" 
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                step="0.01"
                required 
                onFocus={(e) => {
                    e.target.style.borderColor = '#2e7d32';
                    e.target.style.background = 'white';
                    e.target.style.boxShadow = '0 0 0 4px rgba(46, 125, 50, 0.1)';
                }}
                onBlur={(e) => {
                    e.target.style.borderColor = '#eceff1';
                    e.target.style.background = '#fcfdfe';
                    e.target.style.boxShadow = 'none';
                }}
                />
            </div>
            
            {/* ปุ่มลัด Quick Add */}
            <div style={styles.quickBtnGroup}>
              <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(100)}
                onMouseOver={e => e.currentTarget.style.background = '#e8f5e9'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+100</button>
              <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(500)}
                onMouseOver={e => e.currentTarget.style.background = '#e8f5e9'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+500</button>
              <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(1000)}
                onMouseOver={e => e.currentTarget.style.background = '#e8f5e9'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+1,000</button>
               <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(5000)}
                onMouseOver={e => e.currentTarget.style.background = '#e8f5e9'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+5,000</button>
            </div>
          </div>

          {/* ปุ่มยืนยัน */}
          <button 
            type="submit" 
            style={styles.btnConfirm}
            disabled={loading}
            onMouseOver={e => !loading && (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseOut={e => !loading && (e.currentTarget.style.transform = 'translateY(0)')}
          >
            {loading ? '⏳ กำลังดำเนินการ...' : 'ยืนยันการฝากเงิน'}
          </button>

          {/* ปุ่มยกเลิก */}
          <button 
            type="button" 
            style={styles.btnCancel}
            onClick={() => navigate('/dashboard')}
            onMouseOver={e => e.currentTarget.style.color = '#546e7a'}
            onMouseOut={e => e.currentTarget.style.color = '#90a4ae'}
          >
            ยกเลิก / กลับหน้าหลัก
          </button>

        </form>
      </div>
    </div>
  );
}