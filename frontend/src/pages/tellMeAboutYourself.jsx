import { useState } from 'react';
import axios from 'axios';

const TellMeAboutYourself = () => {
  const [attemptText, setAttemptText] = useState('');
  const [inputMode, setInputMode] = useState('typed');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!attemptText.trim()) {
      setError('Please type or speak your answer first.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token'); // adjust if you store it differently

      const response = await axios.post(
        'http://localhost:5000/api/tellmeaboutyourself/submit',
        { attemptText, inputMode },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice input not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAttemptText(transcript);
      setInputMode('voice');
    };
    recognition.onerror = () => setError('Voice recognition error. Try typing instead.');
    recognition.start();
  };

  return (
    <div>
      <h2>Tell Me About Yourself Coach</h2>

      <textarea
        rows={6}
        value={attemptText}
        onChange={(e) => { setAttemptText(e.target.value); setInputMode('typed'); }}
        placeholder="Type your answer here..."
      />

      <button onClick={handleVoiceInput}>🎤 Speak Instead</button>
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Analyzing...' : 'Submit'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {result && (
        <div>
          <h3>Score: {result.score}/10 🎉</h3>
          <h4>Strengths:</h4>
          <ul>{result.feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h4>Improvements:</h4>
          <ul>{result.feedback.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <h4>Suggested Rewrite:</h4>
          <p>{result.feedback.rewriteSuggestion}</p>
        </div>
      )}
    </div>
  );
};

export default TellMeAboutYourself;