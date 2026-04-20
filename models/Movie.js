const mongoose = require('mongoose');

  // TODO: (Parts 1-5)
  // Main movie fields here:
const movieSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Movie name is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  year: {
    type: Number,
    required: [true, 'Year is required']
  },
  genres: {
    type: [String],
    required: [true, 'At least one genre is required']
  },
  rating: {
    type: Number,
    min: 0,
    max: 10,
    required: [true, 'Rating is required']
  },

  director: {
    type: String
  },
  // @author Princess Bernardino - required for the edit/details logic.
  //This stores the user who created the movie
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

// EXPORT MODEL
module.exports = mongoose.model('Movie', movieSchema);