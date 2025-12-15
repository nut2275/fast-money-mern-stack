import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function MyDebt() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  // ดึงรายการสินเชื่อ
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

  // ฟังก์ชันจ่ายหนี้
  const handleRepay = async (loanId, amount) => {
    // ใช้ confirm แบบปกติ หรือจะเปลี่ยนเป็น SweetAlert ในอนาคตก็ได้
    const confirm = window.confirm(`คุณต้องการชำระหนี้ยอด ฿${amount.toLocaleString()} ใช่หรือไม่?`);
    if (!confirm) return;

    try {
      const userId = localStorage.getItem('userId');
      const res = await api.post('/loans/repay', { userId, loanId });

      if (res.data.success) {
        alert('🎉 ชำระหนี้สำเร็จ! ขอบคุณที่ใช้บริการครับ');
        fetchLoans(); // โหลดข้อมูลใหม่
      }
    } catch (err) {
      alert(err.response?.data?.message || 'จ่ายหนี้ไม่สำเร็จ (เงินไม่พอหรือระบบขัดข้อง)');
    }
  };

  // --- Styles (CSS-in-JS) ---
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      paddingTop: '40px',
      minHeight: '100vh',
      background: '#f8f9fa' // พื้นหลังสีเทาอ่อนทั้งหน้า
    },
    wrapper: {
      width: '100%',
      maxWidth: '650px',
      padding: '0 20px',
      boxSizing: 'border-box'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '25px'
    },
    title: {
      fontSize: '1.8rem',
      fontWeight: '700',
      color: '#1a237e', // สีน้ำเงินเข้ม theme เดียวกับ Loan
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    backBtn: {
      background: 'white',
      border: '1px solid #ddd',
      color: '#666',
      padding: '8px 15px',
      borderRadius: '20px',
      cursor: 'pointer',
      fontSize: '0.9rem',
      fontWeight: '600',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '5px'
    },
    // การ์ดรายการหนี้
    loanCard: {
      background: 'white',
      borderRadius: '16px',
      padding: '20px',
      marginBottom: '20px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
      border: '1px solid #eee',
      transition: 'transform 0.2s',
      position: 'relative',
      overflow: 'hidden'
    },
    loanHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '15px'
    },
    amount: {
      fontSize: '1.6rem',
      fontWeight: '700',
      color: '#333',
      margin: '5px 0'
    },
    label: {
      fontSize: '0.85rem',
      color: '#888',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    detailsRow: {
      display: 'flex',
      gap: '20px',
      fontSize: '0.9rem',
      color: '#555',
      marginTop: '10px',
      paddingTop: '15px',
      borderTop: '1px solid #f5f5f5'
    },
    // ปุ่มสถานะ (Badge)
    badge: (status) => ({
      padding: '5px 12px',
      borderRadius: '20px',
      fontSize: '0.8rem',
      fontWeight: '600',
      display: 'inline-block',
      background: status === 'PAID' ? '#e8f5e9' : status === 'PENDING' ? '#fff3e0' : '#ffebee',
      color: status === 'PAID' ? '#2e7d32' : status === 'PENDING' ? '#ef6c00' : '#c62828',
      border: `1px solid ${status === 'PAID' ? '#c8e6c9' : status === 'PENDING' ? '#ffe0b2' : '#ffcdd2'}`
    }),
    payBtn: {
      background: '#dc3545', // สีแดง
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '30px',
      cursor: 'pointer',
      fontWeight: 'bold',
      fontSize: '0.95rem',
      boxShadow: '0 4px 10px rgba(220, 53, 69, 0.3)',
      transition: 'all 0.2s',
      marginTop: '15px',
      width: '100%'
    }
  };

  // Helper สำหรับแปลงวันที่
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        
        {/* Header Section */}
        <div style={styles.header}>
          <h2 style={styles.title}>
            <span>💸</span> หนี้สินของฉัน
          </h2>
          <button 
            onClick={() => navigate('/dashboard')} 
            style={styles.backBtn}
            onMouseOver={(e) => e.currentTarget.style.background = '#f5f5f5'}
            onMouseOut={(e) => e.currentTarget.style.background = 'white'}
          >
            ⬅ กลับหน้าหลัก
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div style={{ textAlign: 'center', color: '#888', marginTop: '50px' }}>กำลังโหลดข้อมูลหนี้สิน...</div>
        ) : loans.length === 0 ? (
          // Empty State
          <div style={{ 
            textAlign: 'center', 
            padding: '50px', 
            background: 'white', 
            borderRadius: '16px', 
            boxShadow: '0 4px 15px rgba(0,0,0,0.05)' 
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🎉</div>
            <h3 style={{ color: '#2e7d32', margin: '0 0 10px 0' }}>คุณไม่มีหนี้สิน</h3>
            <p style={{ color: '#666', margin: 0 }}>สุขภาพทางการเงินของคุณยอดเยี่ยมมาก!</p>
          </div>
        ) : (
          // Loan List
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {loans.map((loan) => (
              <div key={loan._id} style={styles.loanCard}>
                
                {/* ส่วนหัวการ์ด: สถานะ + ยอดเงิน */}
                <div style={styles.loanHeader}>
                  <div>
                    <div style={styles.label}>ยอดเงินต้นคงเหลือ</div>
                    {/* แสดงยอดเงินที่กู้ (หรือถ้า Backend ส่ง remainingBalance มาก็แก้ตรงนี้ได้) */}
                    <div style={styles.amount}>
                      ฿{loan.amount.toLocaleString()}
                    </div>
                  </div>
                  <div style={styles.badge(loan.status)}>
                    {loan.status === 'PAID' && '✔ จ่ายครบแล้ว'}
                    {loan.status === 'PENDING' && '⏳ รออนุมัติ'}
                    {loan.status === 'APPROVED' && '⚡ ต้องชำระ'}
                  </div>
                </div>

                {/* รายละเอียดเพิ่มเติม */}
                <div style={styles.detailsRow}>
                  <div>
                    <span style={{ fontWeight: '600' }}>📅 วันที่กู้:</span> {formatDate(loan.createdAt)}
                  </div>
                  <div>
                    <span style={{ fontWeight: '600' }}>⏱ ผ่อน:</span> {loan.termMonths} เดือน
                  </div>
                  <div>
                    <span style={{ fontWeight: '600' }}>% ดอกเบี้ย:</span> {loan.interestRate}%
                  </div>
                </div>

                {/* ปุ่มจ่ายหนี้ (แสดงเฉพาะถ้าสถานะคือ APPROVED) */}
                {loan.status === 'APPROVED' && (
                  <button 
                    onClick={() => handleRepay(loan._id, loan.amount)}
                    style={styles.payBtn}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    💳 ชำระหนี้สิน (เต็มจำนวน)
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}