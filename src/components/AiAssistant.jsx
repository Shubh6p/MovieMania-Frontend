import { useState, useEffect, lazy, Suspense } from 'react';
import MascotSvg from './MascotSvg';
import './AiAssistant.css';

const AiChatModal = lazy(() => import('./AiChatModal'));

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setShowTooltip(true);
    }, 1200);

    return () => clearTimeout(showTimer);
  }, []);

  const handleOpen = () => {
    setShowTooltip(false);
    setIsOpen(true);
  };

  return (
    <>
      {!isOpen && (
        <div className="ai-mascot-wrapper">
          {showTooltip && (
            <div className="ai-tooltip">
              <span style={{ cursor: 'pointer' }} onClick={handleOpen}>
                Hey! Can I suggest a movie?
              </span>
              <button
                type="button"
                className="ai-tooltip-close"
                aria-label="Dismiss suggestion tooltip"
                onClick={() => setShowTooltip(false)}
              >
                ✕
              </button>
            </div>
          )}

          <button
            type="button"
            className="ai-mascot-btn"
            aria-label="Open MovieMania AI assistant"
            onClick={handleOpen}
          >
            <MascotSvg />
          </button>
        </div>
      )}

      {isOpen && (
        <Suspense fallback={null}>
          <AiChatModal onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
