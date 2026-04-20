// @author Princess Bernardino
// Import Movie model because we need to check who owns a movie
const Movie = require('../models/Movie');

// Middleware to check if a user is logged in
function isLoggedIn(req, res, next) {
  // If no userId is stored in session, user is not logged in
  if (!req.session.userId) {
    return res.redirect('/login');
  }

  // If logged in, continue to next middleware/route
  next();
}

// Middleware to check if the logged in user owns the movie
async function isMovieOwner(req, res, next) {
  try {
    // Find the movie by the id in the URL
    const movie = await Movie.findById(req.params.id);

    // If no movie exists, show error
    if (!movie) {
      return res.status(404).send('Movie not found');
    }

    // Compare movie owner to current logged in user
    if (movie.owner.toString() !== req.session.userId) {
      return res.status(403).send('You are not allowed to edit this movie');
    }

    // Save movie into request so we can reuse it in the next route
    req.movie = movie;

    // Continue
    next();
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
}

// Export both middleware functions
module.exports = { isLoggedIn, isMovieOwner };