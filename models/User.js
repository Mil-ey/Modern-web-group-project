// @author Princess Bernardino
const mongoose = require('mongoose');

// User schema for registration/login
// Stores current user account info used for registration and login
const userSchema = new mongoose.Schema({
  username: {
    // Username field
    type: String,
    required: [true, 'Username is required'],
    trim: true,
    unique: true,
    minlength: [3, 'Username must be at least 3 characters']
  },

  // Email field
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    unique: true,
    lowercase: true
  },

  // Password field
  // Stores HASHED password, not plain password
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  }
});

// EXPORT MODEL
module.exports = mongoose.model('User', userSchema);