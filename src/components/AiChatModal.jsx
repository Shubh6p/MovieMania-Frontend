import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { askAiRecommendations } from '../services/api';
import MascotSvg from './MascotSvg';

const QUICK_CHIPS = [
  'Mind-bending thriller',
  'Feel-good Bollywood comedy',
  'Anime like Naruto',
  'Binge-worthy Hindi web series',
];

const STORAGE_KEY = 'moviemania_ai_chat_history';

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hey! Describe any movie, anime, or web series mood or plot and I will find matching recommendations for you.',
  recommendations: [],
};

function loadSavedMessages() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [INITIAL_MESSAGE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore corrupted storage
  }
  return [INITIAL_MESSAGE];
}

export default function AiChatModal({ onClose }) {
  const [messages, setMessages] = useState(loadSavedMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  const handleClearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const sendPrompt = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      recommendations: [],
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await askAiRecommendations(trimmed);
      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: data.message || 'Here are my recommendations:',
        recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const friendlyText =
        err.status === 429
          ? 'You have sent too many requests. Please wait a few minutes and try again!'
          : err.message || 'Unable to reach MovieMania AI right now. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: friendlyText,
          recommendations: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(input);
    }
  };

  return (
    <div
      className="ai-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="MovieMania AI Assistant"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ai-modal-card">
        <div className="ai-modal-header">
          <div className="ai-modal-title-group">
            <div style={{ width: 34, height: 34, flexShrink: 0 }}>
              <MascotSvg size={34} />
            </div>
            <h2 className="ai-modal-title">MovieMania AI</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {messages.length > 1 && (
              <button
                type="button"
                className="ai-clear-btn"
                aria-label="Clear chat history"
                title="Clear chat"
                onClick={handleClearChat}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="ai-close-btn"
              aria-label="Close MovieMania AI"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="ai-messages">
          {messages.map((msg, idx) => (
            <div
              key={msg.id}
              className={`ai-bubble ${
                msg.role === 'user' ? 'ai-bubble-user' : 'ai-bubble-assistant'
              }`}
            >
              <div>{msg.text}</div>

              {idx === 0 && (
                <div className="ai-chips">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className="ai-chip"
                      onClick={() => sendPrompt(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="ai-rec-list">
                  {msg.recommendations.map((rec, rIdx) =>
                    rec.available && rec.movieId ? (
                      <Link
                        key={`${rec.movieId}-${rIdx}`}
                        to={`/movie/?id=${rec.movieId}`}
                        className="ai-rec-card"
                        onClick={onClose}
                      >
                        {rec.poster && (
                          <img
                            src={rec.poster}
                            alt={`${rec.title} poster`}
                            className="ai-rec-poster"
                          />
                        )}
                        <div className="ai-rec-body">
                          <div className="ai-rec-title">{rec.title}</div>
                          <div className="ai-rec-reason">{rec.reason}</div>
                          <div className="ai-rec-footer">
                            <span className="ai-rec-badge">Available on MovieMania</span>
                            <span className="ai-rec-link-label">View Movie →</span>
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div key={`${rec.title}-${rIdx}`} className="ai-rec-plain">
                        <div className="ai-rec-plain-title">{rec.title}</div>
                        <div className="ai-rec-plain-reason">{rec.reason}</div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="ai-bubble ai-bubble-assistant" style={{ width: 'auto' }}>
              <div className="ai-typing" aria-label="AI is typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="ai-input-area">
          <div className="ai-input-row">
            <textarea
              className="ai-textarea"
              rows={1}
              maxLength={300}
              placeholder="Describe a movie, mood, or plot..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              className="ai-send-btn"
              disabled={loading || !input.trim()}
              onClick={() => sendPrompt(input)}
            >
              Send
            </button>
          </div>
          <div className="ai-char-count">{input.length}/300</div>
        </div>
      </div>
    </div>
  );
}
