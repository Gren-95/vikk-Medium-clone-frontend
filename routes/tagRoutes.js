const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const tagController = require('../controllers/tagController');

// Get all tags (public)
router.get('/', tagController.getAllTags);

// Create a new tag (protected)
router.post('/', auth, tagController.createTag);

// Get a single tag (public)
router.get('/:id', tagController.getTag);

// Update a tag (protected)
router.put('/:id', auth, tagController.updateTag);

// Delete a tag (protected)
router.delete('/:id', auth, tagController.deleteTag);

module.exports = router;
