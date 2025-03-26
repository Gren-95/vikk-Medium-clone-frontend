const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const auth = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

// Get all articles (public)
router.get('/', articleController.getAllArticles);

// Get a single article (public)
router.get('/:id', validateObjectId(), articleController.getArticle);

// Create a new article (protected)
router.post('/', auth, articleController.createArticle);

// Update an article (protected)
router.put('/:id', [validateObjectId(), auth], articleController.updateArticle);

// Delete an article (protected)
router.delete('/:id', [validateObjectId(), auth], articleController.deleteArticle);

module.exports = router;
