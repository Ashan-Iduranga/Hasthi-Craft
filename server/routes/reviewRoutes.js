const express = require('express');
const { updateReview, deleteReview, recentReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public: a few good recent reviews for the home page
router.get('/recent', recentReviews);

// Changing or deleting a review needs a logged-in user (the controller checks who)
router.patch('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
