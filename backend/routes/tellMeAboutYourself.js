const express = require('express');
const router = express.Router();
const { submitAttempt, getAttempts } = require('../controllers/tellMeAboutYourselfController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/submit', protect, submitAttempt);
router.get('/attempts', protect, getAttempts);

module.exports = router;