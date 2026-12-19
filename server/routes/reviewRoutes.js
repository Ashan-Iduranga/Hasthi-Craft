const express = require('express');
const { updateReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Changing or deleting a review needs a logged-in user (the controller checks who)
router.use(protect);

router.patch('/:id', updateReview);
router.delete('/:id', deleteReview);

module.exports = router;
