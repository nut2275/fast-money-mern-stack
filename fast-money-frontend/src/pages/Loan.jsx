import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import '../App.css';

export default function Loan() {
  const navigate = useNavigate();
  
  // State
  const [formData, setFormData] = useState({
    occupation: '',
    salary: '',
    amount: '',
    term: '12'
  });

  // คำนวณยอดผ่อน (Derived State)
  const calculateMonthlyPayment = () => {
    if (formData.amount && formData.term) {
      const principal = parseFloat(formData.amount);
      const months = parseInt(formData.term);
      const rate = 0.15; // 15% ต่อปี

      // สูตรดอกเบี้ย Flat Rate
      const totalInterest = principal * rate * (months / 12);
      const totalAmount = principal + totalInterest;
      return totalAmount / months;
    }
    return 0;
  };

  const monthlyPayment = calculateMonthlyPayment();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem('userId');

    try {
      // ส่งข้อมูลเป็นหน่วย "บาท" ปกติ (Backend จะไปจัดการ *100 เป็นสตางค์เอง)
      const res = await api.post('/loans/request', {
        userId,
        amount: parseFloat(formData.amount),
        termMonths: parseInt(formData.term),
        interestRate: 15,
        monthlyPayment: monthlyPayment
      });

      if (res.data.success) {
        if (res.data.loan.status === 'APPROVED') {
          // ใช้ SweetAlert หรือ Alert ปกติ
          alert(`🎉 อนุมัติสำเร็จ!\nยอดเงิน ฿${parseFloat(formData.amount).toLocaleString()} ถูกโอนเข้าบัญชีแล้ว`);
        } else {
          alert('📝 เอกสารส่งเรียบร้อย กรุณารอผลการพิจารณา');
        }
        navigate('/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการขอสินเชื่อ');
    }
  };

  // --- Styles (Internal CSS for Component) ---
  const styles = {
    card: {
      background: '#fff',
      padding: '40px',
      borderRadius: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      width: '100%',
      maxWidth: '550px', // ปรับให้ไม่กว้างเกินไป
      boxSizing: 'border-box',
    },
    headerRow: {
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      marginBottom: '30px',
      borderBottom: '2px solid #f0f2f5',
      paddingBottom: '20px'
    },
    sectionTitle: {
      color: '#333', 
      fontSize: '1.1rem', 
      fontWeight: '600',
      marginBottom: '15px',
      marginTop: '10px'
    },
    inputGroup: {
      marginBottom: '20px'
    },
    label: {
      display: 'block',
      color: '#555',
      marginBottom: '8px',
      fontSize: '0.95rem',
      fontWeight: '500'
    },
    input: {
      width: '100%',
      padding: '12px 15px',
      borderRadius: '10px',
      border: '1px solid #ddd',
      fontSize: '1rem',
      outline: 'none',
      transition: 'all 0.3s',
      boxSizing: 'border-box'
    },
    summaryBox: {
      background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', // ไล่สีฟ้าสวยๆ
      padding: '20px',
      borderRadius: '15px',
      marginTop: '30px',
      textAlign: 'center',
      border: '1px solid #90caf9',
      boxShadow: '0 4px 15px rgba(33, 150, 243, 0.15)'
    },
    myDebtBtn: {
      background: 'transparent',
      border: '1px solid #dc3545',
      color: '#dc3545',
      padding: '6px 15px',
      borderRadius: '20px',
      cursor: 'pointer',
      fontSize: '0.85rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      transition: 'all 0.2s'
    }
  };

  return (
    <div className="container" style={{ padding: '20px', minHeight: '100vh', alignItems: 'flex-start', paddingTop: '50px' }}>
      <div style={styles.card}>
        
        {/* Header */}
        <div style={styles.headerRow}>
            <div>
                <h1 style={{ color: '#0033cc', margin: 0, fontSize: '1.8rem', fontWeight: '700' }}>ขอสินเชื่อ 💰</h1>
                <p style={{ margin: '5px 0 0 0', color: '#888', fontSize: '0.9rem' }}>Fast Money Express Loan</p>
            </div>
            <button 
                onClick={() => navigate('/my-debt')}
                style={styles.myDebtBtn}
                onMouseOver={(e) => { e.currentTarget.style.background = '#dc3545'; e.currentTarget.style.color = 'white'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#dc3545'; }}
            >
                <span>📜</span> ประวัติหนี้
            </button>
        </div>

        <form onSubmit={handleSubmit}>
          
          {/* Section 1 */}
          <h3 style={styles.sectionTitle}>1. ข้อมูลผู้กู้</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div style={styles.inputGroup}>
                <label style={styles.label}>อาชีพ</label>
                <input 
                    style={styles.input} 
                    type="text" 
                    name="occupation" 
                    value={formData.occupation} 
                    onChange={handleChange} 
                    placeholder="เช่น โปรแกรมเมอร์" 
                    required 
                />
            </div>
            <div style={styles.inputGroup}>
                <label style={styles.label}>เงินเดือน (บาท)</label>
                <input 
                    style={styles.input} 
                    type="number" 
                    name="salary" 
                    value={formData.salary} 
                    onChange={handleChange} 
                    placeholder="25000" 
                    required 
                />
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '10px 0 20px 0' }} />

          {/* Section 2 */}
          <h3 style={styles.sectionTitle}>2. รายละเอียดสินเชื่อ</h3>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>วงเงินที่ต้องการกู้ (บาท)</label>
            <input 
              style={styles.input} 
              type="number" 
              name="amount" 
              value={formData.amount} 
              onChange={handleChange} 
              min="1000"
              step="100" 
              placeholder="ระบุจำนวนเงิน (ขั้นต่ำ 1,000)"
              required 
            />
            {/* Helper Text */}
            <small style={{ color: '#888', marginTop: '5px', display: 'block' }}>* วงเงินไม่เกิน 50,000 บาท อนุมัติทันที</small>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>ระยะเวลาผ่อนชำระ</label>
            <select 
              name="term" 
              value={formData.term} 
              onChange={handleChange}
              style={{ ...styles.input, cursor: 'pointer', appearance: 'auto' }}
            >
              <option value="12">12 เดือน (1 ปี)</option>
              <option value="24">24 เดือน (2 ปี)</option>
              <option value="36">36 เดือน (3 ปี)</option>
            </select>
          </div>

          {/* Summary Box (จะโชว์ก็ต่อเมื่อคำนวณยอดได้) */}
          {monthlyPayment > 0 && (
            <div style={styles.summaryBox}>
              <p style={{ margin: 0, color: '#1565c0', fontSize: '0.9rem', fontWeight: '500' }}>ผ่อนชำระประมาณเดือนละ</p>
              <h1 style={{ margin: '5px 0', color: '#0d47a1', fontSize: '2.5rem', fontWeight: 'bold' }}>
                ฿{monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </h1>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '10px', fontSize: '0.85rem', color: '#555' }}>
                <span>ดอกเบี้ย 15% ต่อปี</span>
                <span>•</span>
                <span>แบบลดต้นลดดอก</span>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
            <button 
              type="button" 
              style={{ ...styles.input, background: '#f5f5f5', border: 'none', color: '#666', fontWeight: 'bold', cursor: 'pointer' }} 
              onClick={() => navigate('/dashboard')}
            >
              ยกเลิก
            </button>
            <button 
                type="submit" 
                className="btn-primary" 
                style={{ 
                    ...styles.input, 
                    background: '#0033cc', 
                    color: 'white', 
                    border: 'none', 
                    fontWeight: 'bold', 
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(0, 51, 204, 0.3)'
                }}
            >
              ยืนยันการกู้เงิน
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}