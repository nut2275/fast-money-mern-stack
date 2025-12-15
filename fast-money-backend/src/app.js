require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Connect Database
connectDB();

const app = express();

// Middleware
app.use(cors()); // อนุญาตให้ Frontend ยิงมาได้
app.use(express.json()); // อ่าน JSON Body ได้
app.use(morgan('dev')); // Log request สวยๆ ใน Terminal

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/loans', require('./routes/loanRoutes'));

// Test Route
app.get('/', (req, res) => {
  res.send('Fast Money API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});