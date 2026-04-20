// Import Express so we can create a router
const express = require('express');

// Create a router object
const router = express.Router();

// Import the Movie model so we can read and update movie data
const Movie = require('../models/Movie');

// Import middleware:
// - isLoggedIn checks if user is signed in
// - isMovieOwner checks if the logged in user owns the movie
const { isLoggedIn, isMovieOwner } = require('../middleware/auth');


// =====================================================
// TODO: (1-5) - MOVIE LISTING + ADDING MOVIES
// completed by Hiryti Mebrahtu
// =====================================================
// - GET all movies
// - GET add movie form
// - POST add movie form
// - validation for new movies
// - restricting add movie to logged in users
// =====================================================
router.get('/', async (req, res) => {
  try {
    const movies = await Movie.find();
    res.render('movies/index', { movies });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/new', isLoggedIn, (req, res) => {
  res.render('movies/new', {
    errors: []
  });
});

router.post('/new', isLoggedIn, async (req, res) => {
  const { name, description, year, genres, rating, director } = req.body;
  const errors = [];

  if (!name || name.trim() === '') {
    errors.push('Movie name is required');
  }

  if (!description || description.trim() === '') {
    errors.push('Description is required');
  }

  if (!year || isNaN(year)) {
    errors.push('Valid year is required');
  }

  if (!genres || genres.trim() === '') {
    errors.push('At least one genre is required');
  }

  if (rating === '' || isNaN(rating) || rating < 0 || rating > 10) {
    errors.push('Rating must be between 0 and 10');
  }

  if (errors.length > 0) {
    return res.render('movies/new', { errors });
  }

  try {
    const movie = new Movie({
      name,
      description,
      year: Number(year),
      genres: genres.split(',').map(g => g.trim()),
      rating: Number(rating),
      director,
      owner: req.session.userId
    });

    await movie.save();
    res.redirect(`/movies/${movie._id}`);
  } catch (err) {
    console.error(err);
    res.render('movies/new', {
      errors: ['Something went wrong']
    });
  }
});



// =====================================================
// @author Princess Bernardino PART 6 - SHOW MOVIE DETAILS
// Route: GET /movies/:id
// =====================================================
router.get('/:id', async (req, res) => {
  try {
    // Look for the movie using the id from the URL
    const movie = await Movie.findById(req.params.id).populate('owner');

    // If no movie is found, return a 404 error
    if (!movie) {
      return res.status(404).send('Movie not found');
    }

    // If movie exists, render the show.ejs page
    // and send the movie object to that page
    res.render('movies/show', { movie });
  } catch (err) {
    // If something goes wrong (bad id, DB issue, etc.)
    console.error(err);
    res.status(500).send('Server error');
  }
});



// =====================================================
// @author Princess Bernardino PART 7 - SHOW EDIT FORM
// Route: GET /movies/:id/edit
// =====================================================
// Two checs:
// 1. isLoggedIn -> user must be logged in
// 2. isMovieOwner -> user must be the person who created the movie
// If both checks pass, the movie is stored in req.movie by the middleware, so we do not need to query the database again here.
router.get('/:id/edit', isLoggedIn, isMovieOwner, (req, res) => {
  // Render the edit page
  // Send the movie object so the form can pre-fill existing values
  // Send an empty errors array in case there are no validation errors yet
  res.render('movies/edit', {
    movie: req.movie,
    errors: []
  });
});



// =====================================================
// @author Princess Bernardino PART 7 - HANDLE EDIT FORM SUBMISSION
// Route: POST /movies/:id/edit
// =====================================================
// The form values come from req.body.
// Manually validate the fields.
// If validation fails, re-render the edit page with errors.
// If validation passes, update the movie and save it.
router.post('/:id/edit', isLoggedIn, isMovieOwner, async (req, res) => {
  // Get the values from the submitted form
  const { name, description, year, genres, rating, director } = req.body;

  // Create an array to store validation error messages
  const errors = [];

  // =========================
  // VALIDATION
  // =========================

  // Check if movie name is empty
  if (!name || name.trim() === '') {
    errors.push('Movie name is required');
  }

  // Check if description is empty
  if (!description || description.trim() === '') {
    errors.push('Description is required');
  }

  // Check if year exists and is a number
  if (!year || isNaN(year)) {
    errors.push('Valid year is required');
  }

  // Check if genres field is empty
  // Since genres are entered as comma-separated text,
  // we still first check if the box has something in it
  if (!genres || genres.trim() === '') {
    errors.push('At least one genre is required');
  }

  // Check rating:
  // - cannot be blank
  // - must be a number
  // - must be between 0 and 10
  if (rating === '' || isNaN(rating) || rating < 0 || rating > 10) {
    errors.push('Rating must be between 0 and 10');
  }

  // =========================
  // IF VALIDATION FAILS
  // =========================
  // Re-render the edit page and show the user the errors
  if (errors.length > 0) {
    return res.render('movies/edit', {
      movie: {
        // Keep the same movie id
        _id: req.movie._id,

        // Keep the form values the user just entered,
        name,
        description,
        year,

        // Convert comma-separated genres into an array
        genres: genres ? genres.split(',').map(g => g.trim()) : [],

        rating,
        director,

        // Keep owner so ownership logic still works in the view if needed
        owner: req.movie.owner
      },
      errors
    });
  }

  try {
    // =========================
    // UPDATE MOVIE FIELDS
    // =========================

    // Update each field on the movie document
    req.movie.name = name;
    req.movie.description = description;
    req.movie.year = Number(year);

    // Convert genres from one text string into an array
    // Example:
    // "Action, Comedy, Drama"
    // becomes:
    // ["Action", "Comedy", "Drama"]
    req.movie.genres = genres.split(',').map(g => g.trim());

    // Convert rating to a number
    req.movie.rating = Number(rating);

    // Save director text
    req.movie.director = director;

    // Save changes to MongoDB
    await req.movie.save();

    // After successful update, redirect back to the movie details page
    res.redirect(`/movies/${req.movie._id}`);
  } catch (err) {
    // If save fails, show an error message
    console.error(err);
    res.render('movies/edit', {
      movie: req.movie,
      errors: ['Something went wrong while updating the movie']
    });
  }
});



// =====================================================
// TODO: (11-14) done by Hiryti Mebrahtu
// =====================================================
// - delete movie
// - extra authorization logic
// - other movie features
// =====================================================

// DELETE MOVIE
router.post('/:id/delete', isLoggedIn, isMovieOwner, async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    res.redirect('/movies');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting movie');
  }
});


// Export router so app.js can use it
module.exports = router;