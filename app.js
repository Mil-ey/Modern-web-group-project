//Import required packages
const express = require('express');
const path = require('path');
const session = require('express-session');
const mongoose = require('mongoose');

//Create Express app
const app = express();

// authRoutes hanfles register , login, logout
// movieRoutes handles movie details + edit routes
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movies');


// TODO: (Parts 1-5)
// MongoDB connection setup
// done by Hiryti Mebrahtu
mongoose.connect(
  "mongodb+srv://meandmy2022self_db_user:PP08wtJol251t752@asgmt2.a8h3qmx.mongodb.net/courseDB",
)
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.error("MongoDB connection error:", err));


// ==============================
// @author Princess Bernardino
// APP CONFIG
// ==============================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ==============================
// @author Princess Bernardino
// SESSION SETUP
// Needed for login/logout
// ==============================
app.use(session({
  secret: 'movieprojectsecret',
  resave: false,
  saveUninitialized: false
}));

// Make current logged in user available in all EJS pages
app.use((req, res, next) => {
  res.locals.currentUser = req.session.userId || null;
  res.locals.currentUsername = req.session.username || null;
  next();
});

// ==============================
// @author Princess Bernardino
// ROUTES
// ==============================
app.use(authRoutes);
app.use('/movies', movieRoutes);

// ==============================
// @author Princess Bernardino
// HOME PAGE
// ==============================
app.get('/', (req, res) => {
  // TODO: (design / homepage / deployment-related layout)
  res.render('index');
});

// ==============================
// @author Princess Bernardino
// START SERVER
// ==============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});