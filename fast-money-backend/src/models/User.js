const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true,
    minlength: 3
  },
  password: { 
    type: String, 
    required: true 
    // หมายเหตุ: ต้องเก็บเป็น Hash (bcrypt) เท่านั้น ห้ามเก็บ Plain text
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true,
    lowercase: true
  },
  fullName: { 
    type: String, 
    required: true 
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('User', userSchema);