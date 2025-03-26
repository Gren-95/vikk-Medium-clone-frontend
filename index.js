const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const articleRoutes = require('./routes/articleRoutes');
const tagRoutes = require('./routes/tagRoutes');
const articleTagRoutes = require('./routes/articleTagRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = process.env.PORT || 9999;

// CORS configuration
const corsOptions = {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
    optionsSuccessStatus: 200,
    preflightContinue: false
};

// Middleware
app.use(cors(corsOptions)); // Enable CORS with options
app.use(express.json());

// Add OPTIONS handling for preflight requests
app.options('*', cors(corsOptions));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('Connected to MongoDB');
}).catch((error) => {
    console.error('Error connecting to MongoDB:', error);
});

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/articles', articleRoutes);
app.use('/tags', tagRoutes);

// Article-Tag relationship routes (mounted at /articles/:articleId/tags)
app.use('/articles', articleTagRoutes);

// Import and use the Swagger configuration
require('./swagger')(app);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    console.log(`Swagger UI is available at http://localhost:${port}/api-docs`);
});