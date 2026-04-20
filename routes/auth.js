// @author Princess Bernardino

// Import Express
const express = require('express');

// Import bcrypt for password hashing/comparing
const bcrypt = require('bcryptjs');

// Import User model
const User = require('../models/User');

// Create router
const router = express.Router();


// =======================================================
// @author Princess Bernardino PART 8 - SHOW REGISTER PAGE
// =======================================================
router.get('/register', (req, res) => {
  res.render('auth/register', {
    errors: [],
    oldInput: {}
  });
});


// =========================
// @author Princess Bernardin - HANDLE REGISTER FORM
// =========================
router.post('/register', async (req, res) => {
  // Get form values from the page
  const { username, email, password, confirmPassword } = req.body;

  // Store validation errors here
  const errors = [];

  // Validation checks

  // Username required
  if (!username || username.trim() === '') {
    errors.push('Username is required');
  }

  // Email required
  if (!email || email.trim() === '') {
    errors.push('Email is required');
  }

  // Password required
  if (!password) {
    errors.push('Password is required');
  }

  // Password minimum length
  if (password && password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  // Password confirmation must match
  if (password !== confirmPassword) {
    errors.push('Passwords do not match');
  }

  try {
    // Check if username already exists
    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      errors.push('Username already exists');
    }

    // Check if email already exists
    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      errors.push('Email already exists');
    }

    // If any errors exist, reload form with messages
    if (errors.length > 0) {
      return res.render('auth/register', {
        errors,
        oldInput: { username, email }
      });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user object
    const user = new User({
      username,
      email,
      password: hashedPassword
    });

    // Save user in MongoDB
    await user.save();

    // Save logged in user info to session
    req.session.userId = user._id.toString();
    req.session.username = user.username;

    // Redirect after successful register
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('auth/register', {
      errors: ['Something went wrong while registering'],
      oldInput: { username, email }
    });
  }
});


// ====================================================
// @author Princess Bernardino Part 9 - SHOW LOGIN PAGE
// ====================================================
router.get('/login', (req, res) => {
  res.render('auth/login', {
    errors: [],
    oldInput: {}
  });
});


// ======================================================
// @author Princess Bernardino Part 9 - HANDLE LOGIN FORM
// ======================================================
router.post('/login', async (req, res) => {
  // Get values from login form
  const { username, password } = req.body;
  const errors = [];

  // Basic validation
  if (!username || username.trim() === '') {
    errors.push('Username is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  // If validation errors exist, reload login form
  if (errors.length > 0) {
    return res.render('auth/login', {
      errors,
      oldInput: { username }
    });
  }

  try {
    // Look for user by username
    const user = await User.findOne({ username });

    // If no user found
    if (!user) {
      return res.render('auth/login', {
        errors: ['Invalid username or password'],
        oldInput: { username }
      });
    }

    // Compare plain password to hashed password in DB
    const isMatch = await bcrypt.compare(password, user.password);

    // If password does not match
    if (!isMatch) {
      return res.render('auth/login', {
        errors: ['Invalid username or password'],
        oldInput: { username }
      });
    }

    // Save user info in session
    req.session.userId = user._id.toString();
    req.session.username = user.username;

    // Redirect after successful login
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('auth/login', {
      errors: ['Something went wrong while logging in'],
      oldInput: { username }
    });
  }
});


// =========================
// @author Princess Bernardino Part 10 - LOGOUT
// =========================
router.get('/logout', (req, res) => {
  // Destroy the session to log the user out
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;