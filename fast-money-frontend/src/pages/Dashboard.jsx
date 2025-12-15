import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const navigate = useNavigate();
  // 🟢 เพิ่ม fullName ใน state
  const [user, setUser] = useState({ username: '', fullName: '', accountNumber: '' });
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchUserData = async (userId) => {
    try {
      // 🟢 ดึงชื่อจริงจาก LocalStorage
      const storedUsername = localStorage.getItem('username');
      const storedFullName = localStorage.getItem('fullName'); 
      
      const accountRes = await api.get(`/transactions/account/${userId}`);
      if (accountRes.data.success) {
        const balanceInBaht = accountRes.data.balance / 100;
        setBalance(balanceInBaht);
        
        // 🟢 Set ค่า fullName เข้าไปใน State
        setUser({
          username: storedUsername || 'User',
          fullName: storedFullName || storedUsername || 'คุณลูกค้า', // ถ้าไม่มีชื่อจริง ให้ใช้ username แทนไปก่อน
          accountNumber: accountRes.data.accountNumber 
        });
        localStorage.setItem('balance', balanceInBaht);
      }

      const txRes = await api.get(`/transactions/${userId}`);
      if (txRes.data.success) {
        setTransactions(txRes.data.data);
      }

    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate('/login'); 
      return;
    }
    fetchUserData(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleCopy = () => {
    if (user.accountNumber) {
      navigator.clipboard.writeText(user.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getTxTypeStyle = (type) => {
    switch (type) {
      case 'DEPOSIT': return { label: 'ฝากเงิน', color: '#2e7d32', sign: '+', bg: '#e8f5e9' };
      case 'WITHDRAW': return { label: 'ถอนเงิน', color: '#c62828', sign: '-', bg: '#ffebee' };
      case 'TRANSFER_IN': return { label: 'รับโอน', color: '#2e7d32', sign: '+', bg: '#e8f5e9' };
      case 'TRANSFER_OUT': return { label: 'โอนออก', color: '#c62828', sign: '-', bg: '#ffebee' };
      case 'LOAN_DISBURSEMENT': return { label: 'สินเชื่อเข้า', color: '#1565c0', sign: '+', bg: '#e3f2fd' };
      case 'LOAN_REPAYMENT': return { label: 'ชำระหนี้', color: '#c62828', sign: '-', bg: '#ffebee' };
      default: return { label: type, color: 'gray', sign: '', bg: '#f5f5f5' };
    }
  };

  // --- Styles ---
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      paddingTop: '40px',
      paddingBottom: '40px',
      minHeight: '100vh',
      background: '#f0f2f5',
      fontFamily: "'Segoe UI', sans-serif"
    },
    wrapper: {
      width: '100%',
      maxWidth: '1100px',
      padding: '0 20px',
      boxSizing: 'border-box'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px'
    },
    greeting: {
      fontSize: '1.8rem',
      fontWeight: '700',
      color: '#1a237e',
      margin: 0
    },
    logoutBtn: {
      background: '#ff5252',
      color: 'white',
      border: 'none',
      padding: '8px 20px',
      borderRadius: '25px',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '0.9rem',
      boxShadow: '0 2px 5px rgba(255, 82, 82, 0.3)',
      transition: '0.2s'
    },
    contentGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '30px',
      alignItems: 'flex-start'
    },
    leftColumn: {
      flex: '1 1 500px',
      minWidth: '300px'
    },
    rightColumn: {
      flex: '1 1 400px',
      minWidth: '300px'
    },
    // บัตร ATM
    balanceCard: {
      background: 'linear-gradient(135deg, #0d47a1 0%, #1976d2 100%)',
      color: 'white',
      padding: '35px',
      borderRadius: '24px',
      marginBottom: '30px',
      boxShadow: '0 10px 30px rgba(13, 71, 161, 0.25)',
      position: 'relative',
      overflow: 'hidden'
    },
    balanceLabel: { fontSize: '1rem', opacity: 0.8, marginBottom: '5px' },
    balanceAmount: { fontSize: '3.5rem', fontWeight: 'bold', margin: '0 0 25px 0', letterSpacing: '-1px' },
    accountInfo: {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      fontSize: '1rem', opacity: 0.9,
      borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '15px'
    },
    copyBtn: {
      background: 'rgba(255,255,255,0.2)',
      border: 'none',
      color: 'white',
      borderRadius: '8px',
      padding: '4px 10px',
      marginLeft: '10px',
      cursor: 'pointer',
      fontSize: '0.85rem',
      transition: 'background 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '5px'
    },
    // เมนูปุ่ม
    menuGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
      gap: '15px',
      marginBottom: '30px'
    },
    menuBtn: {
      background: 'white',
      border: 'none',
      borderRadius: '20px',
      padding: '20px 10px',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '10px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
      transition: 'transform 0.2s',
      color: '#333',
      fontSize: '0.95rem',
      fontWeight: '600'
    },
    iconBox: (color) => ({
      width: '50px',
      height: '50px',
      borderRadius: '14px',
      background: color,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '1.4rem',
      color: 'white',
      marginBottom: '5px'
    }),
    // รายการธุรกรรม
    sectionTitle: {
      fontSize: '1.2rem',
      fontWeight: '700',
      color: '#333',
      marginBottom: '20px'
    },
    txListContainer: {
        background: 'white',
        borderRadius: '24px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
        maxHeight: '600px',
        overflowY: 'auto'
    },
    txList: { display: 'flex', flexDirection: 'column', gap: '15px' },
    txItem: {
      padding: '10px',
      borderRadius: '12px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid #f5f5f5'
    },
    txLeft: { display: 'flex', alignItems: 'center', gap: '15px' },
    txIcon: (bg, color) => ({
      width: '45px', height: '45px', borderRadius: '50%', background: bg, color: color,
      display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.2rem'
    }),
    txDate: { fontSize: '0.85rem', color: '#888', marginTop: '3px' }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '50px', color: '#666' }}>กำลังโหลดข้อมูล...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        
        {/* Header */}
        <div style={styles.header}>
          {/* 🟢 แสดงชื่อจริง (Full Name) แทน Username */}
          <h1 style={styles.greeting}>สวัสดี, {user.fullName} 👋</h1>
          <button onClick={logout} style={styles.logoutBtn}>ออกจากระบบ</button>
        </div>
        
        <div style={styles.contentGrid}>
            
            {/* คอลัมน์ซ้าย */}
            <div style={styles.leftColumn}>
                <div style={styles.balanceCard}>
                    <div style={styles.balanceLabel}>ยอดเงินคงเหลือ</div>
                    <h1 style={styles.balanceAmount}>
                        ฿{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h1>
                    <div style={styles.accountInfo}>
                        <span>เลขบัญชี</span>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ fontFamily: 'monospace', letterSpacing: '2px' }}>
                            {user.accountNumber || '...'}
                            </span>
                            <button 
                                style={styles.copyBtn} 
                                onClick={handleCopy}
                                title="คัดลอกเลขบัญชี"
                            >
                                {copied ? '✅ คัดลอกแล้ว' : '📋 คัดลอก'}
                            </button>
                        </div>
                    </div>
                    <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}></div>
                </div>

                <div style={styles.menuGrid}>
                    <button style={styles.menuBtn} onClick={() => navigate('/deposit')}>
                        <div style={styles.iconBox('#2e7d32')}>📥</div>
                        <span>ฝากเงิน</span>
                    </button>
                    <button style={styles.menuBtn} onClick={() => navigate('/withdraw')}>
                        <div style={styles.iconBox('#c62828')}>📤</div>
                        <span>ถอนเงิน</span>
                    </button>
                    <button style={styles.menuBtn} onClick={() => navigate('/transfer')}>
                        <div style={styles.iconBox('#6a1b9a')}>💸</div>
                        <span>โอนเงิน</span>
                    </button>
                    <button style={styles.menuBtn} onClick={() => navigate('/loan')}>
                        <div style={styles.iconBox('#f9a825')}>💰</div>
                        <span>สินเชื่อ</span>
                    </button>
                </div>
            </div>

            {/* คอลัมน์ขวา */}
            <div style={styles.rightColumn}>
                <div style={styles.sectionTitle}>รายการล่าสุด</div>
                <div style={styles.txListContainer}>
                    {transactions.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#999', padding: '30px' }}>
                        ยังไม่มีรายการธุรกรรม
                        </div>
                    ) : (
                        <div style={styles.txList}>
                        {transactions.slice(0, 10).map((tx) => {
                            const style = getTxTypeStyle(tx.type);
                            const date = new Date(tx.createdAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' });
                            
                            return (
                            <div key={tx._id} style={styles.txItem}>
                                <div style={styles.txLeft}>
                                <div style={styles.txIcon(style.bg, style.color)}>
                                    {style.sign === '+' ? '↓' : '↑'}
                                </div>
                                <div>
                                    <div style={{ fontWeight: '600', color: '#333' }}>{style.label}</div>
                                    <div style={styles.txDate}>{date}</div>
                                </div>
                                </div>
                                <div style={{ fontWeight: 'bold', fontSize: '1rem', color: style.color }}>
                                {style.sign} { (tx.amount / 100).toLocaleString(undefined, { minimumFractionDigits: 2 }) }
                                </div>
                            </div>
                            );
                        })}
                        </div>
                    )}
                </div>
            </div>

        </div>

      </div>
    </div>
  );
}