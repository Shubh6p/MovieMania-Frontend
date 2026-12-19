import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AdminModalContext = createContext(null);

export function AdminModalProvider({ children }) {
  const [modal, setModal] = useState(null);

  const closeWith = useCallback((result) => {
    setModal((current) => {
      if (current?.resolve) current.resolve(result);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeWith(modal.type === 'confirm' ? false : true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, closeWith]);

  const showAlert = useCallback((message, title = 'MovieMania Admin') => {
    return new Promise((resolve) => {
      setModal({
        type: 'alert',
        title,
        message: String(message || ''),
        resolve,
      });
    });
  }, []);

  const showConfirm = useCallback((message, title = 'Confirm Action') => {
    return new Promise((resolve) => {
      setModal({
        type: 'confirm',
        title,
        message: String(message || ''),
        resolve,
      });
    });
  }, []);

  return (
    <AdminModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {modal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modal.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeWith(modal.type === 'confirm' ? false : true);
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            fontFamily: "'Rowdies', sans-serif",
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: '#1e1e1e',
              color: '#f3f4f6',
              border: '1px solid #333',
              borderRadius: '14px',
              padding: '1.5rem',
              boxShadow: '0 0 22px rgba(220, 38, 38, 0.3)',
              textAlign: 'center',
            }}
          >
            <h3
              style={{
                margin: '0 0 0.75rem',
                fontSize: '1.25rem',
                color: '#ef4444',
                fontWeight: 600,
              }}
            >
              {modal.title}
            </h3>
            <p
              style={{
                margin: '0 0 1.5rem',
                fontSize: '0.95rem',
                color: '#e5e7eb',
                lineHeight: 1.5,
                wordBreak: 'break-word',
              }}
            >
              {modal.message}
            </p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              {modal.type === 'confirm' && (
                <button
                  type="button"
                  onClick={() => closeWith(false)}
                  style={{
                    marginTop: 0,
                    backgroundColor: '#2a2a2a',
                    color: '#f3f4f6',
                    border: '1px solid #444',
                    borderRadius: '0.5rem',
                    padding: '0.6rem 1.25rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                autoFocus
                onClick={() => closeWith(true)}
                style={{
                  marginTop: 0,
                  backgroundColor: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  padding: '0.6rem 1.4rem',
                  cursor: 'pointer',
                }}
              >
                {modal.type === 'confirm' ? 'Confirm' : 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminModalContext.Provider>
  );
}

export function useAdminModal() {
  const ctx = useContext(AdminModalContext);
  if (!ctx) throw new Error('useAdminModal must be used inside AdminModalProvider');
  return ctx;
}
