// models/Content.js
const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  subject: String,
  title: String,
  description: String,
  image: String,
  link: String,
  tags: [String],
  
});

module.exports = mongoose.model('Content', contentSchema);
