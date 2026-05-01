const express = require('express');
const { getAllUsers, getUserById, updateProfile, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/profile', updateProfile);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
