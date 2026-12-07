const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getProfile,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  getAllUsers,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);

// Wishlist routes for logged-in customers
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:productId', protect, addToWishlist);
router.delete('/wishlist/:productId', protect, removeFromWishlist);

// Admin route to list registered customers & their order summaries
router.get('/users', protect, adminOnly, getAllUsers);

module.exports = router;
