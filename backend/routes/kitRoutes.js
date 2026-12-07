const express = require('express');
const router = express.Router();
const {
  getKits,
  getKitById,
  createKit,
  deleteKit,
} = require('../controllers/kitController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/', getKits);
router.get('/:id', getKitById);
router.post('/', protect, adminOnly, createKit);
router.delete('/:id', protect, adminOnly, deleteKit);

module.exports = router;
