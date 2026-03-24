import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, RefreshCw, Trophy, User, BookOpen, ListOrdered, ArrowLeft, History } from 'lucide-react';
import { quizData } from './data/questions';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// --- API Helpers ---
const fetchResults = async () => {
  try {
    const response = await fetch(`${API_URL}/results`);
    return await response.json();
  } catch (err) {
    console.error('API Fetch error:', err);
    return [];
  }
};

const postResult = async (name, score, total) => {
  try {
    await fetch(`${API_URL}/results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, score, total })
    });
  } catch (err) {
    console.error('API Post error:', err);
  }
};


// --- Screen Components ---

const WelcomeScreen = ({ onStart }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) onStart(name);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="glass-card fade-in"
    >
      <div className="app-container">
        <BookOpen className="text-gradient" size={48} style={{ marginBottom: '24px' }} />
        <h1>Quiz <span className="text-gradient">Master</span></h1>
        <p style={{ textAlign: 'center', marginBottom: '32px' }}>
          Test your knowledge with our quick MCQ challenge.
        </p>

        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div className="input-container">
            <label htmlFor="name">Enter Your Name</label>
            <input
              type="text"
              id="name"
              placeholder="e.g. John Doe"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary">
            Start Challenge <ChevronRight size={20} style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
          </button>
        </form>

        <Link to="/results" className="nav-link">
          <History size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          View Past Results
        </Link>
      </div>
    </motion.div>
  );
};

const QuizScreen = ({ userName, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  const currentQuestion = quizData[currentIndex];
  const progressPercent = ((currentIndex + 1) / quizData.length) * 100;

  const handleNext = () => {
    let newScore = score;
    if (selectedOption !== null && selectedOption === currentQuestion.correctAnswerIndex) {
      newScore = score + 1;
      setScore(newScore);
    }

    if (currentIndex < quizData.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      onFinish(newScore);
    }
  };

  return (
    <motion.div
      key={currentIndex}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="glass-card"
    >
      <div className="score-badge">
        Question {currentIndex + 1} of {quizData.length}
      </div>

      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
      </div>

      <div className="question-text">
        {currentQuestion.question}
      </div>

      <div className="options-container">
        {currentQuestion.options.map((option, idx) => (
          <button
            key={idx}
            className={`option-btn ${selectedOption === idx ? 'selected' : ''}`}
            onClick={() => setSelectedOption(idx)}
          >
            {option}
          </button>
        ))}
      </div>

      <button
        className="btn-primary"
        onClick={handleNext}
        disabled={selectedOption === null}
        style={{ marginTop: '20px', opacity: selectedOption === null ? 0.6 : 1 }}
      >
        {currentIndex === quizData.length - 1 ? 'Finish Quiz' : 'Next Question'}
      </button>

      <div style={{ marginTop: '24px', fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Good luck, {userName}!
      </div>
    </motion.div>
  );
};

const ResultScreen = ({ userName, score, totalQuestions, onRestart }) => {
  const percentage = (score / totalQuestions) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="glass-card"
      style={{ textAlign: 'center' }}
    >
      <Trophy className="text-gradient" size={60} style={{ marginBottom: '24px' }} />
      <h1>Quiz Result</h1>
      <p style={{ marginBottom: '10px' }}>Excellent work, {userName}!</p>

      <div style={{ margin: '30px 0' }}>
        <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Your Score</p>
        <div style={{ fontSize: '4rem', fontWeight: '800', lineHeight: 1 }} className="text-gradient">
          {score}/{totalQuestions}
        </div>
        <p style={{ fontSize: '1rem', marginTop: '10px', color: '#c084fc' }}>
          You scored {Math.round(percentage)}% Correct!
        </p>
      </div>

      <button className="btn-primary" onClick={onRestart}>
        Try Again <RefreshCw size={20} style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
      </button>

      <div style={{ marginTop: '20px' }}>
        <Link to="/results" className="nav-link">
          <BookOpen size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          View Leaderboard
        </Link>
      </div>
    </motion.div>
  );
};

const LeaderboardScreen = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResults = async () => {
      const data = await fetchResults();
      setResults(data);
      setLoading(false);
    };
    loadResults();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card"
    >
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        <Link to="/" style={{ color: 'white', marginRight: '16px' }}><ArrowLeft size={24} /></Link>
        <h2 style={{ margin: 0 }}>Hall of Fame</h2>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}><RefreshCw className="animate-spin" /></div>
      ) : results.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
          <p>No records found in database.</p>
          <Link to="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none', marginTop: '20px' }}>
            Be the First!
          </Link>
        </div>
      ) : (
        <ul className="results-list">
          {results.map((res) => (
            <li key={res.id} className="result-item">
              <div className="result-name">
                <User size={18} style={{ color: 'var(--accent-vibrant)' }} />
                <div>
                  <div>{res.name}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(res.created_at).toLocaleString()}</div>
                </div>
              </div>
              <div className="result-score">
                {res.score}/{res.total}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <Link to="/" className="nav-link">Back to Home</Link>
      </div>
    </motion.div>
  );
};

// --- Main Route Component ---

const QuizApp = () => {
  const [screen, setScreen] = useState('welcome');
  const [userName, setUserName] = useState('');
  const [finalScore, setFinalScore] = useState(0);

  const startQuiz = (name) => {
    setUserName(name);
    setScreen('quiz');
  };

  const finishQuiz = async (score) => {
    await postResult(userName, score, quizData.length);
    setFinalScore(score);
    setScreen('result');
  };

  const restartQuiz = () => {
    setScreen('welcome');
    setFinalScore(0);
  };

  return (
    <AnimatePresence mode="wait">
      {screen === 'welcome' && (
        <WelcomeScreen key="welcome" onStart={startQuiz} />
      )}

      {screen === 'quiz' && (
        <QuizScreen
          key="quiz"
          userName={userName}
          onFinish={finishQuiz}
        />
      )}

      {screen === 'result' && (
        <ResultScreen
          key="result"
          userName={userName}
          score={finalScore}
          totalQuestions={quizData.length}
          onRestart={restartQuiz}
        />
      )}
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <div id="root">
        <Routes>
          <Route path="/" element={<QuizApp />} />
          <Route path="/results" element={<LeaderboardScreen />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
