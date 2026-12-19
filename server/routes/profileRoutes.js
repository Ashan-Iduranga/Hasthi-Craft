const express = require('express');
const {
  updateProfile,
  changePassword,
  listAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Everything here changes the logged-in user's own account
router.use(protect);

router.patch('/', updateProfile);
router.put('/password', changePassword);
router.get('/addresses', listAddresses);
router.post('/addresses', addAddress);
router.patch('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);

module.exports = router;
