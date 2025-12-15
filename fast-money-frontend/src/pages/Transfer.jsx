import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Transfer() {
  const navigate = useNavigate();
  const [targetAccount, setTargetAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  // State สำหรับ Modal แจ้งเตือนทั่วไป
  const [modal, setModal] = useState({ show: false, type: '', title: '', message: '' });
  
  // State สำหรับ Modal ยืนยันการโอน
  const [confirmModal, setConfirmModal] = useState(false);
  const [recipientName, setRecipientName] = useState(''); // เก็บชื่อผู้รับที่ได้จาก API

  // จัดการ Background สีม่วง
  useEffect(() => {
    const originalBackground = document.body.style.background;
    const originalMinHeight = document.body.style.minHeight;
    document.body.style.background = 'linear-gradient(135deg, #f3e5f5 0%, #ede7f6 100%)';
    document.body.style.minHeight = '100vh';
    return () => {
      document.body.style.background = originalBackground;
      document.body.style.minHeight = originalMinHeight;
    };
  }, []);

  // --- 1. ขั้นตอนตรวจสอบก่อนโอน (ยิง API หาชื่อคนรับ) ---
  const handleReview = async (e) => {
    e.preventDefault();
    if (loading) return;

    // Validation
    if (!targetAccount || targetAccount.length < 10) {
      showModal('error', 'ข้อมูลไม่ถูกต้อง', 'กรุณากรอกเลขบัญชีปลายทางให้ครบ 10 หลัก');
      return;
    }
    const valAmount = parseFloat(amount);
    if (isNaN(valAmount) || valAmount <= 0) {
      showModal('error', 'จำนวนเงินไม่ถูกต้อง', 'กรุณาระบุจำนวนเงินที่ต้องการโอน');
      return;
    }

    setLoading(true); // หมุนรอ

    try {
      // 🟢 ยิง API ไปถามชื่อเจ้าของบัญชีปลายทาง
      const res = await api.get(`/transactions/account-owner/${targetAccount}`);
      
      if (res.data.success) {
        // ✅ เจอชื่อแล้ว! เก็บใส่ state แล้วเปิด Modal ยืนยัน
        setRecipientName(res.data.fullName);
        setConfirmModal(true);
      }
    } catch (err) {
      // ❌ ถ้าไม่เจอ หรือมี Error
      const errorMsg = err.response?.data?.message || 'ไม่พบข้อมูลบัญชีปลายทาง';
      showModal('error', 'ไม่พบบัญชี', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. ขั้นตอนโอนจริง (ตัดเงิน) ---
  const executeTransfer = async () => {
    setConfirmModal(false); // ปิดหน้ายืนยัน
    setLoading(true); // หมุนรอ
    const userId = localStorage.getItem('userId');

    try {
      const res = await api.post('/transactions/transfer', {
        userId,
        targetAccountNumber: targetAccount,
        amount: parseFloat(amount)
      });

      if (res.data.success) {
        showModal(
            'success', 
            'โอนเงินสำเร็จ!', 
            `โอนไปยัง: ${targetAccount}\nชื่อบัญชี: ${recipientName}\nจำนวน: ฿${parseFloat(amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
        );
        // Reset Form
        setTargetAccount('');
        setAmount('');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'เกิดข้อผิดพลาด';
      if (errorMsg.includes('ไม่พบ') || errorMsg.includes('ถูกต้อง')) {
        showModal('error', 'ไม่พบบัญชีปลายทาง', 'เลขบัญชีนี้ไม่มีอยู่ในระบบ');
      } else if (errorMsg.includes('พอ')) {
        showModal('error', 'ยอดเงินไม่พอ', 'เงินในบัญชีของคุณไม่พอสำหรับทำรายการนี้');
      } else if (errorMsg.includes('ตัวเอง')) {
        showModal('error', 'ทำรายการไม่ได้', 'ไม่สามารถโอนเงินเข้าบัญชีตัวเองได้');
      } else {
        showModal('error', 'โอนเงินไม่สำเร็จ', errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper Functions
  const showModal = (type, title, message) => {
    setModal({ show: true, type, title, message });
  };

  const closeModal = () => {
    setModal({ ...modal, show: false });
    if (modal.type === 'success') {
      navigate('/dashboard');
    }
  };

  const addAmount = (value) => {
    setAmount((prev) => {
      const current = parseFloat(prev) || 0;
      return (current + value).toString();
    });
  };

  // --- Styles ---
  const styles = {
    container: {
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      minHeight: '100vh', padding: '20px', fontFamily: "'Segoe UI', sans-serif", boxSizing: 'border-box'
    },
    card: {
      background: '#ffffff', padding: '45px 40px', borderRadius: '24px',
      boxShadow: '0 15px 35px rgba(106, 27, 154, 0.12)', width: '100%', maxWidth: '520px',
      boxSizing: 'border-box', position: 'relative'
    },
    header: { textAlign: 'center', marginBottom: '35px' },
    iconBox: {
      width: '65px', height: '65px', borderRadius: '50%', background: '#f3e5f5', color: '#6a1b9a',
      display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2rem', margin: '0 auto 15px auto',
      boxShadow: '0 4px 10px rgba(106, 27, 154, 0.15)'
    },
    title: { fontSize: '1.8rem', fontWeight: '800', color: '#4a148c', margin: 0 },
    subTitle: { color: '#7b1fa2', marginTop: '8px', fontSize: '0.95rem', fontWeight: '500' },
    
    inputGroup: { marginBottom: '25px' },
    label: { display: 'block', marginBottom: '10px', color: '#4a148c', fontWeight: '700', fontSize: '1rem' },
    
    inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
    currencySymbol: { position: 'absolute', left: '20px', fontSize: '1.5rem', color: '#6a1b9a', fontWeight: 'bold', zIndex: 1 },
    
    inputAmount: {
      width: '100%', padding: '15px 20px 15px 50px', borderRadius: '16px',
      border: '2px solid #e1bee7', fontSize: '1.8rem', fontWeight: 'bold', textAlign: 'right',
      color: '#6a1b9a', outline: 'none', background: '#fcfdfe', transition: 'all 0.2s', boxSizing: 'border-box'
    },
    inputText: {
      width: '100%', padding: '15px 20px', borderRadius: '16px',
      border: '2px solid #e1bee7', fontSize: '1.1rem', fontWeight: '600',
      color: '#333', outline: 'none', background: '#fafafa', transition: 'all 0.2s', boxSizing: 'border-box',
      letterSpacing: '1.5px', fontFamily: 'monospace'
    },
    
    quickBtnGroup: { display: 'flex', gap: '12px', marginTop: '15px', justifyContent: 'center', flexWrap: 'wrap' },
    quickBtn: {
      background: 'white', border: '1px solid #e1bee7', color: '#7b1fa2',
      padding: '8px 15px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', transition: 'all 0.2s'
    },
    
    btnConfirm: {
      width: '100%', padding: '16px', borderRadius: '16px', border: 'none',
      background: 'linear-gradient(to right, #7b1fa2, #9c27b0)',
      color: 'white', fontSize: '1.15rem', fontWeight: '800', cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: '25px', boxShadow: '0 8px 20px rgba(123, 31, 162, 0.25)', opacity: loading ? 0.8 : 1
    },
    btnCancel: {
      width: '100%', padding: '15px', background: 'transparent', border: 'none',
      color: '#9575cd', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginTop: '12px'
    },

    // --- Modal Styles ---
    modalOverlay: {
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
    },
    modalContent: {
      background: 'white', padding: '30px', borderRadius: '24px',
      width: '90%', maxWidth: '380px', textAlign: 'center',
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    },
    confirmLabel: { color: '#666', fontSize: '0.9rem', marginBottom: '5px' },
    confirmValue: { color: '#333', fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '15px' },
    confirmDivider: { height: '1px', background: '#eee', margin: '15px 0' },
    confirmAmount: { color: '#6a1b9a', fontSize: '2rem', fontWeight: '800', margin: '10px 0' },
    btnModalConfirm: {
        width: '100%', padding: '14px', borderRadius: '16px', border: 'none',
        background: '#2e7d32', color: 'white', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px'
    },
    btnModalCancel: {
        width: '100%', padding: '14px', borderRadius: '16px', border: 'none',
        background: '#f5f5f5', color: '#666', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.iconBox}>💸</div>
          <h1 style={styles.title}>โอนเงิน</h1>
          <p style={styles.subTitle}>กรอกข้อมูลเพื่อโอนเงิน</p>
        </div>

        <form onSubmit={handleReview}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>เลขบัญชีปลายทาง (10 หลัก)</label>
            <input 
                style={styles.inputText}
                type="text" 
                value={targetAccount}
                onChange={(e) => setTargetAccount(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="ระบุเลขบัญชี"
                required
                onFocus={(e) => e.target.style.borderColor = '#7b1fa2'}
                onBlur={(e) => e.target.style.borderColor = '#e1bee7'}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>จำนวนเงิน (บาท)</label>
            <div style={styles.inputWrapper}>
                <span style={styles.currencySymbol}>฿</span>
                <input 
                    style={styles.inputAmount} 
                    type="number" 
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="1"
                    required 
                    onFocus={(e) => {
                        e.target.style.borderColor = '#7b1fa2';
                        e.target.style.background = 'white';
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = '#e1bee7';
                        e.target.style.background = '#fcfdfe';
                    }}
                />
            </div>
            <div style={styles.quickBtnGroup}>
              <button type="button" style={styles.quickBtn} onClick={() => addAmount(100)}>+100</button>
              <button type="button" style={styles.quickBtn} onClick={() => addAmount(500)}>+500</button>
              <button type="button" style={styles.quickBtn} onClick={() => addAmount(1000)}>+1,000</button>
            </div>
          </div>

          <button type="submit" style={styles.btnConfirm} disabled={loading}>
            {loading ? 'กำลังตรวจสอบ...' : 'ตรวจสอบข้อมูล'}
          </button>

          <button type="button" style={styles.btnCancel} onClick={() => navigate('/dashboard')}>
            ยกเลิก
          </button>
        </form>
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
                <h2 style={{margin: '0 0 20px 0', color: '#4a148c'}}>ยืนยันการโอน</h2>
                
                <div style={{textAlign: 'left', background: '#f9f9f9', padding: '20px', borderRadius: '16px'}}>
                    <div style={styles.confirmLabel}>โอนไปยังบัญชี</div>
                    <div style={styles.confirmValue}>{targetAccount}</div>
                    
                    <div style={styles.confirmLabel}>ชื่อบัญชี</div>
                    <div style={styles.confirmValue} style={{...styles.confirmValue, color: '#2e7d32'}}>
                        {recipientName} {/* 🟢 แสดงชื่อจริงตรงนี้ */}
                    </div>
                    
                    <div style={styles.confirmDivider}></div>
                    
                    <div style={styles.confirmLabel}>จำนวนเงิน</div>
                    <div style={styles.confirmAmount}>
                        ฿{parseFloat(amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                     <div style={{fontSize: '0.8rem', color: '#888'}}>ค่าธรรมเนียม: ฿0.00</div>
                </div>

                <button style={styles.btnModalConfirm} onClick={executeTransfer}>
                    ยืนยันโอนทันที
                </button>
                <button style={styles.btnModalCancel} onClick={() => setConfirmModal(false)}>
                    แก้ไขข้อมูล
                </button>
            </div>
        </div>
      )}

      {/* General Modal */}
      {modal.show && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={{fontSize: '3rem', marginBottom: '15px', color: modal.type === 'success' ? '#2e7d32' : '#c62828'}}>
              {modal.type === 'success' ? '🎉' : '⚠️'}
            </div>
            <h2 style={{fontSize: '1.4rem', fontWeight: 'bold', margin: '0 0 10px 0', color: '#333'}}>{modal.title}</h2>
            <p style={{fontSize: '0.95rem', color: '#666', marginBottom: '20px', whiteSpace: 'pre-line'}}>{modal.message}</p>
            <button 
                style={{
                    padding: '10px 25px', borderRadius: '20px', border: 'none', width: '100%',
                    background: modal.type === 'success' ? '#2e7d32' : '#c62828',
                    color: 'white', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer'
                }} 
                onClick={closeModal}
            >
              {modal.type === 'success' ? 'กลับหน้าหลัก' : 'ตกลง'}
            </button>
          </div>
        </div>
      )}
      <style>{`@keyframes popIn { 0% { transform: scale(0.8); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }`}</style>
    </div>
  );
}