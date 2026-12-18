import { useState, useEffect } from 'react';

const MESSAGES = [
  'Connecting to server... 📡',
  'Waking up backend…',
  'Loading movies…',
  'Almost ready…',
  'Still working, thanks for your patience…',
];

export default function LoadingOverlay({ visible, error, onRetry }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (!visible || error) {
      setMsgIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [visible, error]);

  if (!visible) return null;

  return (
    <div id="loadingOverlay" aria-live="polite" style={{ display: 'grid' }}>
      <div className="loader-card">
        <div className="brand">MovieMania</div>
        <div className="spinner" aria-hidden="true"></div>
        <p id="loaderMsg">
          {error ? 'Unable to reach server. Please try again.' : MESSAGES[msgIndex]}
        </p>

        <div className="progress">
          <span className="bar" id="loaderProgress"></span>
        </div>

        <button
          id="retryBtn"
          className={`retry ${error ? '' : 'hidden'}`}
          type="button"
          onClick={onRetry}
        >
          Retry
        </button>
        <small className="hint">Using free resources — warming up may take a moment.</small>
      </div>
    </div>
  );
}
