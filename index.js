// index.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const cookieParser = require('cookie-parser');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Routes
const studentResponseRoutes = require('./routes/studentResponses');
const userRoutes = require('./routes/userRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const quizRoutes = require('./routes/quizRoutes');
const enhancedRoutes = require('./routes/enhancedRoutes');

// Load environment variables
dotenv.config();

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // For JSON body parsing
app.use(express.urlencoded({ extended: true })); // For URL-encoded form data
app.use(cookieParser()); // To read JWT from cookies
app.use(express.static(path.join(__dirname, 'public')));

// EJS settings
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1); // Exit process if MongoDB connection fails
  });

// Routes
app.use('/responses', studentResponseRoutes);
app.use('/users', userRoutes);
app.use('/', dashboardRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/enhanced', enhancedRoutes);

// Home route
app.get('/', (req, res) => {
  res.render('home');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
