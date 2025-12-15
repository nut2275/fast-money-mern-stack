import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Deposit from './pages/Deposit';
import Withdraw from './pages/Withdraw';
import Loan from './pages/Loan';
import Transfer from './pages/Transfer'; // <--- เพิ่ม 1
import MyDebt from './pages/MyDebt';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/deposit" element={<Deposit />} />
      <Route path="/withdraw" element={<Withdraw />} />
      <Route path="/loan" element={<Loan />} />
      <Route path="/transfer" element={<Transfer />} />
      <Route path="/my-debt" element={<MyDebt />} />
    </Routes>
  );
}

export default App;