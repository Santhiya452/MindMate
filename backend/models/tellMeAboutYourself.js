const mongoose = require('mongoose');

const tellMeAboutYourselfSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attemptText: {
    type: String,
    required: true
  },
  inputMode: {
    type: String,
    enum: ['typed', 'voice'],
    default: 'typed'
  },
  score: {
    type: Number,
    min: 0,
    max: 10,
    required: true
  },
  feedback: {
    strengths: [String],
    improvements: [String],
    rewriteSuggestion: String
  },
  scoreBreakdown: {
    structure: Number,
    clarity: Number,
    length: Number,
    confidence: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('TellMeAboutYourself', tellMeAboutYourselfSchema);