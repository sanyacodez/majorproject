const jwt = require('jsonwebtoken');
const User = require('../models/User');

const isLoggedIn = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.redirect('/users/login'); // Or render login page with error
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET); // Use the same secret used while signing

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.redirect('/users/login');
    }

    req.user = user; // Attach user data to request
    next();
  } catch (err) {
    console.error('Auth Error:', err);
    return res.redirect('/users/login');
  }
};

module.exports = isLoggedIn;
