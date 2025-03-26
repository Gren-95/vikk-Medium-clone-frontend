const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');
const articleTagController = require('../controllers/articleTagController');

// Get tags for an article (public)
router.get('/:articleId/tags', validateObjectId, articleTagController.getArticleTags);

// Add tags to an article (protected)
router.post('/:articleId/tags', validateObjectId, auth, articleTagController.addArticleTags);

// Remove tags from an article (protected)
router.delete('/:articleId/tags', validateObjectId, auth, articleTagController.removeArticleTags);

module.exports = router;
