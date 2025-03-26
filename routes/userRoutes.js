const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const userController = require('../controllers/userController');

// Get all users (public)
router.get('/', userController.getAllUsers);

// Create a new user (public)
router.post('/', userController.createUser);

// Get a single user (public)
router.get('/:id', userController.getUser);

// Update a user (protected)
router.put('/:id', auth, userController.updateUser);

// Delete a user (protected)
router.delete('/:id', auth, userController.deleteUser);

module.exports = router;
