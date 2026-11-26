const TellMeAboutYourself = require('../models/tellMeAboutYourself');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.submitAttempt = async (req, res) => {
  try {
    const { attemptText, inputMode } = req.body;
    const userId = req.user.id; // from auth middleware

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
You are a strict but encouraging placement interview coach.
Evaluate this "Tell me about yourself" answer from a BCA student.

Answer: "${attemptText}"

Respond ONLY in JSON format, no markdown, no backticks:
{
  "score": (number 0-10),
  "scoreBreakdown": {
    "structure": (0-10),
    "clarity": (0-10),
    "length": (0-10),
    "confidence": (0-10)
  },
  "strengths": [list of 2-3 specific things done well],
  "improvements": [list of 2-3 specific, strict fixes needed - point out hedging words, filler words, weak structure],
  "rewriteSuggestion": "a tightened, stronger version of the answer"
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/```json|```/g, '').trim();
    const feedback = JSON.parse(responseText);

    const attempt = await TellMeAboutYourself.create({
      userId,
      attemptText,
      inputMode,
      score: feedback.score,
      scoreBreakdown: feedback.scoreBreakdown,
      feedback: {
        strengths: feedback.strengths,
        improvements: feedback.improvements,
        rewriteSuggestion: feedback.rewriteSuggestion
      }
    });

    res.status(200).json(attempt);
  } catch (error) {
    console.error('Error in submitAttempt:', error);
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};

exports.getAttempts = async (req, res) => {
  try {
    const userId = req.user.id;
    const attempts = await TellMeAboutYourself.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
};