import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function MyDebt() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLoans = async () => {
    try {
      const userId = localStorage.getItem('userId');
      const res = await api.get(`/loans/${userId}`);
      if (res.data.success) {
        setLoans(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // 🟢 Logic ใหม่: คำนวณดอกเบี้ยโดยคิดตามจำนวนปี (Months / 12)
  const calculateFinalAmount = (amount, rate, months) => {
    const years = months / 12; // แปลงเดือนเป็นปี (เช่น 24 เดือน = 2 ปี)
    
    // ดอกเบี้ยทั้งหมด = เงินต้น x %ต่อปี x จำนวนปี
    const interest = amount * (rate / 100) * years; 
    
    const total = amount + interest;
    return { interest, total, years };
  };

  const handleRepay = async (loanId, amount, rate, months) => {
    const { interest, total, years } = calculateFinalAmount(amount, rate, months);

    // แจงรายละเอียดใน Confirm Box ให้ชัดเจน
    const message = `
    🧾 สรุปยอดปิดบัญชีสินเชื่อ
    ---------------------------
    💰 เงินต้นคงเหลือ: ฿${amount.toLocaleString()}
    📅 ระยะเวลา: ${months} เดือน (${years} ปี)
    📈 ดอกเบี้ย (${rate}% x ${years} ปี): ฿${interest.toLocaleString()}
    ---------------------------
    ✅ ยอดที่ต้องชำระสุทธิ: ฿${total.toLocaleString()}
    
    ยืนยันการชำระเงินเพื่อปิดยอดหนี้?`;

    const confirm = window.confirm(message);
    if (!confirm) return;

    try {
      const userId = localStorage.getItem('userId');
      const res = await api.post('/loans/repay', { userId, loanId });

      if (res.data.success) {
        alert(`🎉 ปิดหนี้สำเร็จ!\nระบบได้หักเงินจำนวน ฿${total.toLocaleString()} เรียบร้อยแล้ว`);
        fetchLoans();
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'ทำรายการไม่สำเร็จ';
      alert(errorMsg.includes('พอ') ? '⚠️ ยอดเงินในบัญชีไม่พอชำระเงินต้นรวมดอกเบี้ยครับ' : errorMsg);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  // --- Styles (Minimal & Clean UI) ---
  const styles = {
    container: {
      display: 'flex', justifyContent: 'center', paddingTop: '40px', paddingBottom: '60px',
      minHeight: '100vh', background: '#f8f9fa', fontFamily: "'Segoe UI', 'Sarabun', sans-serif"
    },
    wrapper: { width: '100%', maxWidth: '500px', padding: '0 20px', boxSizing: 'border-box' },
    
    // Header
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    title: { fontSize: '1.4rem', fontWeight: '700', color: '#343a40', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' },
    backBtn: {
      background: 'white', border: '1px solid #dee2e6', color: '#495057', padding: '6px 14px',
      borderRadius: '20px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500',
      transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '5px'
    },

    // Empty State
    emptyState: {
      textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '16px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.02)', border: '1px solid #f1f3f5'
    },

    // Loan Card (Minimal Style)
    loanCard: {
      background: 'white', borderRadius: '16px', padding: '0', marginBottom: '20px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.03)', border: '1px solid #e9ecef', overflow: 'hidden'
    },
    
    // Card Header (Date & ID)
    cardHeader: {
      padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      borderBottom: '1px solid #f1f3f5', background: '#fff'
    },
    dateText: { fontSize: '0.8rem', color: '#868e96', fontWeight: '400' },
    
    // Badge Status
    badge: (status) => ({
      padding: '4px 10px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '600', letterSpacing: '0.3px',
      background: status === 'APPROVED' ? '#fff3cd' : status === 'PAID' ? '#d3f9d8' : '#e9ecef',
      color: status === 'APPROVED' ? '#856404' : status === 'PAID' ? '#2b8a3e' : '#495057',
    }),

    // Card Body
    cardBody: { padding: '20px' },
    
    // Data Rows
    row: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', alignItems: 'center' },
    label: { fontSize: '0.9rem', color: '#868e96', fontWeight: '400' }, // สีเทาอ่อน ไม่หนา
    value: { fontSize: '0.95rem', color: '#343a40', fontWeight: '500' }, // สีเข้ม ความหนาปานกลาง
    
    // Highlight Text
    interestText: { fontSize: '0.95rem', color: '#e67700', fontWeight: '500' }, // ส้ม

    // Divider
    divider: { height: '1px', background: '#f1f3f5', margin: '15px 0' },

    // Total Section
    totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '5px' },
    totalLabel: { fontSize: '0.95rem', color: '#212529', fontWeight: '600' },
    totalAmount: { fontSize: '1.4rem', color: '#c92a2a', fontWeight: '700', lineHeight: '1' }, // แดงเข้ม

    // Action Button
    payBtn: {
      width: '100%', padding: '12px', marginTop: '20px', border: 'none', borderRadius: '10px',
      background: '#fa5252', // Red Modern
      color: 'white', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer',
      transition: 'background 0.2s'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        
        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}><span>💼</span> หนี้สินของฉัน</h2>
          <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>
            กลับหน้าหลัก
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', color: '#adb5bd', marginTop: '40px', fontSize: '0.9rem' }}>กำลังโหลดข้อมูล...</div>
        ) : loans.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={{ fontSize: '2.5rem', marginBottom: '10px', opacity: 0.7 }}>🎉</div>
            <h3 style={{ color: '#495057', margin: '0 0 5px 0', fontSize: '1.1rem' }}>ไม่พบรายการหนี้สิน</h3>
            <p style={{ color: '#adb5bd', margin: 0, fontSize: '0.9rem' }}>คุณไม่มีรายการสินเชื่อที่ค้างชำระ</p>
          </div>
        ) : (
          <div>
            {loans.map((loan) => {
               // 🟢 เรียกใช้ฟังก์ชันคำนวณใหม่
               const { interest, total, years } = calculateFinalAmount(loan.amount, loan.interestRate, loan.termMonths);

               return (
                <div key={loan._id} style={styles.loanCard}>
                  
                  {/* Card Header */}
                  <div style={styles.cardHeader}>
                    <span style={styles.dateText}>วันที่กู้: {formatDate(loan.createdAt)}</span>
                    <span style={styles.badge(loan.status)}>
                      {loan.status === 'PAID' ? 'ชำระแล้ว' : loan.status === 'APPROVED' ? 'รอชำระเงิน' : 'รออนุมัติ'}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div style={styles.cardBody}>
                    <div style={styles.row}>
                      <span style={styles.label}>เงินต้นคงเหลือ</span>
                      <span style={styles.value}>฿{loan.amount.toLocaleString()}</span>
                    </div>

                    <div style={styles.row}>
                      <span style={styles.label}>ระยะเวลาผ่อน</span>
                      <span style={styles.value}>{loan.termMonths} เดือน ({years} ปี)</span>
                    </div>
                    
                    <div style={styles.row}>
                      <span style={styles.label}>ดอกเบี้ย ({loan.interestRate}% ต่อปี)</span>
                      <span style={styles.interestText}>+ ฿{interest.toLocaleString()}</span>
                    </div>
                    
                    <div style={styles.divider}></div>

                    <div style={styles.totalRow}>
                      <span style={styles.totalLabel}>ยอดปิดบัญชีสุทธิ</span>
                      <span style={styles.totalAmount}>฿{total.toLocaleString()}</span>
                    </div>

                    {loan.status === 'APPROVED' && (
                      <button 
                        onClick={() => handleRepay(loan._id, loan.amount, loan.interestRate, loan.termMonths)}
                        style={styles.payBtn}
                        onMouseOver={(e) => e.currentTarget.style.background = '#e03131'}
                        onMouseOut={(e) => e.currentTarget.style.background = '#fa5252'}
                      >
                        ชำระหนี้ทั้งหมด
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}