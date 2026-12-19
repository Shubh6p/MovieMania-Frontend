import { useState, useEffect, useCallback } from 'react';
import { getAiUsage, clearAiLogs } from '../../services/api';
import { useAdminModal } from './AdminModal';

export default function AiUsagePanel({ active, role, locked }) {
  const { showAlert, showConfirm } = useAdminModal();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const loadUsage = useCallback(async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await getAiUsage(targetPage, 10);
      setData(res);
    } catch (err) {
      console.error('Failed to load AI usage:', err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    if (active && !locked) {
      loadUsage(page);
    }
  }, [active, locked, page, loadUsage]);

  if (locked) {
    return <p style={{ color: 'red' }}>❌ You don’t have access to AI usage &amp; chat logs.</p>;
  }

  const usage = data?.usage || { date: '—', used: 0, limit: 500, remaining: 500 };
  const breakdown = data?.breakdown || {};
  const recentChats = data?.recentChats || [];
  const pagination = data?.pagination || { page: 1, limit: 10, total: recentChats.length, totalPages: 1 };
  const pct = usage.limit > 0 ? Math.min(100, Math.round((usage.used / usage.limit) * 100)) : 0;

  const handleClear = async () => {
    const confirmed = await showConfirm('Clear all temporary AI chat logs?');
    if (!confirmed) return;
    try {
      const res = await clearAiLogs();
      await showAlert(res.message || 'Cleared.');
      setPage(1);
      loadUsage(1);
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <h2>🤖 AI Usage &amp; Chat History</h2>

      <div style={{ marginBottom: '1.25rem' }}>
        <p>
          <strong>Date (UTC):</strong> {usage.date}
        </p>
        <p>
          <strong>AI Calls Used Today:</strong> {usage.used} / {usage.limit}
        </p>
        <p>
          <strong>Remaining Left Today:</strong>{' '}
          <span style={{ color: usage.remaining > 100 ? '#16a34a' : '#facc15', fontWeight: 700 }}>
            {usage.remaining}
          </span>
        </p>

        <div
          style={{
            width: '100%',
            height: 12,
            background: '#111',
            borderRadius: 6,
            overflow: 'hidden',
            border: '1px solid #333',
            marginTop: 8,
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: pct > 85 ? '#ef4444' : '#dc2626',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '0.6rem',
          marginBottom: '1.25rem',
        }}
      >
        <div style={{ background: '#111', padding: '0.6rem', borderRadius: 8, border: '1px solid #333' }}>
          <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Gemini API</div>
          <div style={{ fontSize: '1.1rem', color: '#fff' }}>{breakdown.gemini || 0}</div>
        </div>
        <div style={{ background: '#111', padding: '0.6rem', borderRadius: 8, border: '1px solid #333' }}>
          <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Cache Hits (Saved)</div>
          <div style={{ fontSize: '1.1rem', color: '#16a34a' }}>{breakdown.cached || 0}</div>
        </div>
        <div style={{ background: '#111', padding: '0.6rem', borderRadius: 8, border: '1px solid #333' }}>
          <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Blocked Off-Topic</div>
          <div style={{ fontSize: '1.1rem', color: '#ef4444' }}>{breakdown.blocked || 0}</div>
        </div>
        <div style={{ background: '#111', padding: '0.6rem', borderRadius: 8, border: '1px solid #333' }}>
          <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Greetings</div>
          <div style={{ fontSize: '1.1rem', color: '#fff' }}>{breakdown.greeting || 0}</div>
        </div>
        <div style={{ background: '#111', padding: '0.6rem', borderRadius: 8, border: '1px solid #333' }}>
          <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Fallback</div>
          <div style={{ fontSize: '1.1rem', color: '#facc15' }}>{breakdown.fallback || 0}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.85rem', color: '#aaa' }}>
          Temporary User Chat History (auto-deletes after 1 day)
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" onClick={() => loadUsage(page)} disabled={loading} style={{ marginTop: 0, padding: '0.45rem 0.9rem' }}>
            {loading ? 'Refreshing...' : '🔄 Refresh'}
          </button>
          {role === 'owner' && (
            <button type="button" onClick={handleClear} style={{ marginTop: 0, padding: '0.45rem 0.9rem' }}>
              🗑 Clear History
            </button>
          )}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="session-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>User Prompt</th>
              <th>Type</th>
              <th>AI Reply</th>
              <th>Recs</th>
            </tr>
          </thead>
          <tbody>
            {recentChats.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#aaa' }}>
                  No recent AI chats yet.
                </td>
              </tr>
            ) : (
              recentChats.map((chat) => (
                <tr key={chat._id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                    {chat.createdAt ? new Date(chat.createdAt).toLocaleString() : '—'}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{chat.prompt}</td>
                  <td style={{ fontSize: '0.8rem' }}>{chat.status}</td>
                  <td style={{ fontSize: '0.8rem', color: '#ccc' }}>{chat.responseMessage}</td>
                  <td>{chat.recommendationsCount ?? 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginTop: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            style={{
              marginTop: 0,
              padding: '0.45rem 0.9rem',
              opacity: page <= 1 ? 0.5 : 1,
              cursor: page <= 1 ? 'not-allowed' : 'pointer',
            }}
          >
            ← Prev
          </button>
          <span style={{ fontSize: '0.85rem', color: '#ccc' }}>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages || loading}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            style={{
              marginTop: 0,
              padding: '0.45rem 0.9rem',
              opacity: page >= pagination.totalPages ? 0.5 : 1,
              cursor: page >= pagination.totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Next →
          </button>
        </div>
      )}
    </>
  );
}
