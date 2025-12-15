import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Withdraw() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(0); // 🟢 State เก็บยอดเงินคงเหลือ
  const [loading, setLoading] = useState(false);

  // 🟢 ดึงข้อมูลยอดเงินล่าสุดเมื่อเข้าหน้านี้
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const res = await api.get(`/transactions/account/${userId}`);
        if (res.data.success) {
          setBalance(res.data.balance / 100); // แปลงสตางค์เป็นบาท
        }
      } catch (err) {
        console.error("Failed to fetch balance:", err);
      }
    };
    fetchBalance();
  }, []);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);

    if (!withdrawAmount || withdrawAmount <= 0) {
      alert('กรุณาระบุจำนวนเงินให้ถูกต้อง');
      return;
    }

    // 🟢 เช็คยอดเงินหน้าบ้านก่อนส่งไป Backend (UX ที่ดี)
    if (withdrawAmount > balance) {
      alert(`ยอดเงินในบัญชีไม่พอ (มีอยู่ ฿${balance.toLocaleString()})`);
      return;
    }

    const userId = localStorage.getItem('userId');
    setLoading(true);

    try {
      const res = await api.post('/transactions/withdraw', {
        userId,
        amount: withdrawAmount
      });

      if (res.data.success) {
        setTimeout(() => {
            alert(`💸 ถอนเงินสำเร็จ!\nกรุณารับเงินสดจำนวน ฿${withdrawAmount.toLocaleString()}`);
            navigate('/dashboard');
        }, 100);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'ยอดเงินไม่พอ หรือเกิดข้อผิดพลาด');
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

  // --- Styles (Red Theme) ---
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, #f0f2f5 0%, #e8eaf6 100%)',
      fontFamily: "'Segoe UI', sans-serif, Helvetica, Arial",
      boxSizing: 'border-box'
    },
    card: {
      background: '#ffffff',
      padding: '45px 40px',
      borderRadius: '24px',
      boxShadow: '0 15px 35px rgba(0,0,0,0.08)',
      width: '100%',
      maxWidth: '520px',
      boxSizing: 'border-box',
      transition: 'transform 0.3s ease',
    },
    header: {
      textAlign: 'center',
      marginBottom: '25px' // ลดลงนิดนึงเพื่อแบ่งพื้นที่ให้ Balance
    },
    iconBox: {
      width: '65px',
      height: '65px',
      borderRadius: '50%',
      background: '#ffebee', // แดงอ่อน
      color: '#c62828',      // แดงเข้ม
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '2rem',
      margin: '0 auto 15px auto',
      boxShadow: '0 4px 10px rgba(198, 40, 40, 0.15)'
    },
    title: {
      fontSize: '1.8rem',
      fontWeight: '800',
      color: '#c62828',
      margin: 0
    },
    subTitle: {
        color: '#78909c',
        marginTop: '8px',
        fontSize: '0.95rem',
        fontWeight: '500'
    },
    // 🟢 Style สำหรับแสดงยอดเงินคงเหลือ
    balanceBadge: {
        background: '#fff0f0',
        border: '1px solid #ffcdd2',
        color: '#b71c1c',
        padding: '10px 20px',
        borderRadius: '30px',
        display: 'inline-block',
        fontSize: '1rem',
        fontWeight: 'bold',
        marginBottom: '30px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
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
        color: '#c62828',
        fontWeight: 'bold',
        zIndex: 1
    },
    input: {
      width: '100%',
      padding: '15px 20px 15px 50px',
      borderRadius: '16px',
      border: '2px solid #eceff1',
      fontSize: '1.8rem',
      fontWeight: 'bold',
      textAlign: 'right',
      color: '#c62828',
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
      flexWrap: 'wrap'
    },
    quickBtn: {
      background: 'white',
      border: '1px solid #ffcdd2',
      color: '#c62828',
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
      background: 'linear-gradient(to right, #d32f2f, #ef5350)',
      color: 'white',
      fontSize: '1.15rem',
      fontWeight: '800',
      cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: '25px',
      boxShadow: '0 8px 20px rgba(211, 47, 47, 0.25)',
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
        
        {/* Header Icon */}
        <div style={styles.header}>
          <div style={styles.iconBox}>📤</div>
          <h1 style={styles.title}>ถอนเงินสด</h1>
          <p style={styles.subTitle}>ระบุจำนวนเงินที่ต้องการถอนออกจากบัญชี</p>
        </div>

        {/* 🟢 แสดงยอดเงินคงเหลือ */}
        <div style={{ textAlign: 'center' }}>
            <div style={styles.balanceBadge}>
                ยอดเงินคงเหลือ: ฿{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
        </div>

        <form onSubmit={handleWithdraw}>
          
          {/* ช่องกรอกเงิน */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>จำนวนเงิน (บาท)</label>
            <div style={styles.inputWrapper}>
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
                    e.target.style.borderColor = '#c62828';
                    e.target.style.background = 'white';
                    e.target.style.boxShadow = '0 0 0 4px rgba(198, 40, 40, 0.1)';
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
                onMouseOver={e => e.currentTarget.style.background = '#ffebee'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+100</button>
              <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(500)}
                onMouseOver={e => e.currentTarget.style.background = '#ffebee'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+500</button>
              <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(1000)}
                onMouseOver={e => e.currentTarget.style.background = '#ffebee'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}
              >+1,000</button>
               <button 
                type="button" 
                style={styles.quickBtn} 
                onClick={() => addAmount(5000)}
                onMouseOver={e => e.currentTarget.style.background = '#ffebee'}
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
            {loading ? '⏳ กำลังดำเนินการ...' : 'ยืนยันการถอนเงิน'}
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