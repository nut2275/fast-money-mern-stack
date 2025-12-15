import axios from 'axios';

const api = axios.create({
  // baseURL: 'http://localhost:5000/api', 
  baseURL: 'https://fast-money-backend-4wsw.onrender.com/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;