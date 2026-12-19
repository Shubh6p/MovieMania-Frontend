import { useState, useEffect, useCallback } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getSessions,
  getAdmins,
  addAdmin,
  updateAdmin,
  deleteAdmin,
  getStats,
  getNotifications,
  deleteNotifications,
  getBackupDownloadUrl,
} from '../../services/api';
import AddSeriesPanel from '../../components/admin/AddSeriesPanel';
import AiUsagePanel from '../../components/admin/AiUsagePanel';
import { AdminModalProvider, useAdminModal } from '../../components/admin/AdminModal';
import {
  AddMoviePanel,
  EditMoviePanel,
  DeleteMoviePanel,
  DeleteSeriesPanel,
} from '../../components/admin/MoviePanels';
import '../../styles/admin-style.css';

const NAV_ITEMS = [
  { id: 'addMovie', label: '➕ Add Post' },
  { id: 'addSeries', label: '🎬 Add Series Links' },
  { id: 'generateJSON', label: '⚙ Generate JSON' },
  { id: 'editMovie', label: '✏️ Edit Posts' },
  { id: 'deleteMovie', label: '🗑 Delete Post' },
  { id: 'deleteSeries', label: '🗑 Delete Series' },
  { id: 'analyticsDashboard', label: '📊 Analytics' },
  { id: 'aiUsage', label: '🤖 AI Usage & Chat' },
  { id: 'backupExport', label: '📥 Backup & Export' },
  { id: 'notifications', label: '🔔 Notifications' },
];

function AdminDashboardContent() {
  const { isAuthenticated, username, profile, role, logout, refreshProfile } = useAuth();
  const { showAlert, showConfirm } = useAdminModal();
  const navigate = useNavigate();

  const [activePanel, setActivePanel] = useState('myProfile');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [newAdmin, setNewAdmin] = useState({ username: '', password: '', role: '' });
  const [stats, setStats] = useState({
    totalMovies: 0,
    totalSeries: 0,
    totalAdmins: 0,
    recentLogins: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [selectedNotifs, setSelectedNotifs] = useState([]);
  const [hasUnreadNotifs, setHasUnreadNotifs] = useState(false);

  const [jsonInput, setJsonInput] = useState('');
  const [jsonOutput, setJsonOutput] = useState('');
  const [pwTargetUser, setPwTargetUser] = useState('');
  const [pwNewPassword, setPwNewPassword] = useState('');

  useEffect(() => {
    document.title = 'Admin Panel - MovieMania';
  }, []);

  const checkUnreadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await getNotifications();
      const lastSeen = Number(sessionStorage.getItem('lastSeenNotification') || 0);
      const unread = (Array.isArray(data) ? data : []).some((n) => n.timestamp > lastSeen);
      setHasUnreadNotifs(unread);
    } catch {
      // ignore background dot check error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    checkUnreadNotifications();
  }, [checkUnreadNotifications]);

  const loadSessionsData = useCallback(async () => {
    try {
      const data = await getSessions();
      const list = Array.isArray(data) ? data : [];
      const filtered = role === 'owner' ? list : list.filter((s) => s.username === username);
      setSessions([...filtered].reverse());
    } catch (err) {
      console.error('Error loading sessions:', err);
    }
  }, [role, username]);

  const loadAdminsData = useCallback(async () => {
    try {
      const data = await getAdmins();
      setAdmins(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading admins:', err);
    }
  }, []);

  const loadAnalyticsData = useCallback(async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      console.error('Error loading analytics:', err);
    }
  }, []);

  const loadNotificationsData = useCallback(async () => {
    try {
      const data = await getNotifications();
      const list = Array.isArray(data) ? [...data].reverse() : [];
      setNotifications(list);
      setSelectedNotifs([]);
      if (list.length > 0) {
        const latest = Math.max(...list.map((n) => n.timestamp || 0));
        sessionStorage.setItem('lastSeenNotification', String(latest));
        setHasUnreadNotifs(false);
      }
    } catch (err) {
      console.error('Error loading notifications:', err);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (activePanel === 'myProfile') refreshProfile();
    if (activePanel === 'loginSessions') loadSessionsData();
    if (activePanel === 'manageAdmins' && role === 'owner') loadAdminsData();
    if (activePanel === 'analyticsDashboard' && role !== 'viewer') loadAnalyticsData();
    if (activePanel === 'notifications' && role !== 'viewer') loadNotificationsData();
  }, [
    activePanel,
    isAuthenticated,
    role,
    refreshProfile,
    loadSessionsData,
    loadAdminsData,
    loadAnalyticsData,
    loadNotificationsData,
  ]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login/" replace />;
  }

  const isLocked = (panelId) => {
    if (role === 'owner' || !role) return false;
    if (role === 'admin') {
      return ['manageAdmins', 'changePassword', 'deleteMovie', 'deleteSeries'].includes(panelId);
    }
    if (role === 'viewer') {
      return [
        'manageAdmins',
        'addMovie',
        'addSeries',
        'generateJSON',
        'backupExport',
        'analyticsDashboard',
        'aiUsage',
        'notifications',
        'changePassword',
        'deleteMovie',
        'deleteSeries',
      ].includes(panelId);
    }
    return false;
  };

  const handleAddAdmin = async () => {
    try {
      const res = await addAdmin(newAdmin);
      if (res.success) {
        await showAlert('✅ Admin added!');
        setNewAdmin({ username: '', password: '', role: '' });
        loadAdminsData();
      } else {
        showAlert(`❌ ${res.error || 'Failed to add admin'}`);
      }
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  const handleUpdateAdminField = async (originalUsername, payload) => {
    try {
      const res = await updateAdmin(originalUsername, payload);
      if (res.success) {
        loadAdminsData();
      } else {
        showAlert(`❌ ${res.error || 'Update failed'}`);
      }
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  const handleDeleteAdmin = async (targetUser) => {
    const confirmed = await showConfirm(`Delete admin "${targetUser}"?`);
    if (!confirmed) return;
    try {
      const res = await deleteAdmin(targetUser);
      if (res.success) {
        loadAdminsData();
      } else {
        showAlert(`❌ ${res.error || 'Delete failed'}`);
      }
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  const handleChangePassword = async () => {
    if (!pwTargetUser.trim() || !pwNewPassword) {
      showAlert('Username and new password are required.');
      return;
    }
    try {
      const res = await updateAdmin(pwTargetUser.trim(), { password: pwNewPassword });
      if (res.success) {
        await showAlert('✅ Password updated!');
        setPwTargetUser('');
        setPwNewPassword('');
      } else {
        showAlert(`❌ ${res.error || 'Failed to update password'}`);
      }
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  const handleFormatJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed, null, 2));
    } catch (err) {
      setJsonOutput(`Invalid JSON: ${err.message}`);
    }
  };

  const handleDeleteSelectedNotifications = async () => {
    if (selectedNotifs.length === 0) {
      showAlert('No notifications selected.');
      return;
    }
    const confirmed = await showConfirm(`Delete ${selectedNotifs.length} selected notification(s)?`);
    if (!confirmed) return;
    try {
      const msg = await deleteNotifications(selectedNotifs);
      await showAlert(msg);
      loadNotificationsData();
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  const triggerAuthenticatedDownload = (type, filename) => {
    const url = getBackupDownloadUrl(type);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login/', { replace: true });
  };

  return (
    <div className="admin-app">
      <div className="header">
        <h1>
          <Link to="/admin/dashboard/" style={{ color: 'inherit', textDecoration: 'none' }}>
            MovieMania Admin
          </Link>
        </h1>
        <div
          className="profile-container"
          tabIndex={0}
          onMouseEnter={() => setProfileMenuOpen(true)}
          onMouseLeave={() => setProfileMenuOpen(false)}
          onClick={() => setProfileMenuOpen((prev) => !prev)}
        >
          <div className="profile-icon">P</div>
          <div
            className="dropdown-menu"
            style={{ display: profileMenuOpen ? 'block' : 'none' }}
          >
            <a
              href="#myProfile"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePanel('myProfile');
                setProfileMenuOpen(false);
              }}
            >
              My Profile
            </a>
            <a
              href="#loginSessions"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePanel('loginSessions');
                setProfileMenuOpen(false);
              }}
            >
              Check Login Sessions
            </a>
            <a
              href="#manageAdmins"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePanel('manageAdmins');
                setProfileMenuOpen(false);
              }}
            >
              Manage Admins
            </a>
            <a
              href="#changePassword"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePanel('changePassword');
                setProfileMenuOpen(false);
              }}
            >
              Change Password
            </a>
            <a
              href="#logout"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setProfileMenuOpen(false);
                handleLogout();
              }}
            >
              Logout
            </a>
          </div>
        </div>
      </div>

      <div className="dashboard container" style={{ marginTop: '1.5rem' }}>
        <h2>Welcome, Admin!</h2>
        <div className="nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activePanel === item.id ? 'active' : ''}`}
              onClick={() => setActivePanel(item.id)}
            >
              {item.label}
              {item.id === 'notifications' && hasUnreadNotifs && (
                <span
                  id="notif-dot"
                  style={{
                    background: 'red',
                    borderRadius: '50%',
                    width: 10,
                    height: 10,
                    display: 'inline-block',
                    marginLeft: 6,
                  }}
                />
              )}
            </button>
          ))}
        </div>

        {/* My Profile */}
        <div id="myProfile" className={`panel form-container ${activePanel === 'myProfile' ? 'active' : ''}`}>
          <h2>My Profile</h2>
          <p>
            <strong>Username:</strong> <span id="myProfileUsername">{profile?.username || username}</span>
          </p>
          <p>
            <strong>Role:</strong> <span id="myProfileRole">{profile?.role || '—'}</span>
          </p>
          <p>
            <strong>Created At:</strong>{' '}
            <span id="myProfileCreated">
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleString() : '—'}
            </span>
          </p>
          <p>
            <strong>Last Login:</strong>{' '}
            <span id="myProfileLastLogin">{new Date().toLocaleString()}</span>
          </p>
        </div>

        {/* Login Sessions */}
        <div id="loginSessions" className={`panel form-container ${activePanel === 'loginSessions' ? 'active' : ''}`}>
          <h2>Login Activity</h2>
          <table className="session-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Token / IP</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody id="sessionLogs">
              {sessions.map((entry, idx) => (
                <tr key={entry._id || idx}>
                  <td>{entry.username || username || '—'}</td>
                  <td>{entry.ip || (entry.token ? `${entry.token.slice(0, 14)}...` : '—')}</td>
                  <td>{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Manage Admins */}
        <div id="manageAdmins" className={`panel form-container ${activePanel === 'manageAdmins' ? 'active' : ''}`}>
          {isLocked('manageAdmins') ? (
            <p style={{ color: 'red' }}>❌ You don’t have access to manage admins.</p>
          ) : (
            <>
              <h2>Manage Admins</h2>
              <div>
                <input
                  id="newAdminUsername"
                  placeholder="Username"
                  value={newAdmin.username}
                  onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                />
                <input
                  id="newAdminPassword"
                  placeholder="Password"
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                />
                <input
                  id="newAdminRole"
                  placeholder="Role (admin/owner)"
                  value={newAdmin.role}
                  onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                />
                <button type="button" onClick={handleAddAdmin}>
                  Add Admin
                </button>
              </div>
              <table className="session-table" style={{ marginTop: 20 }}>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody id="adminList">
                  {admins.map((admin) => (
                    <tr key={admin._id || admin.username}>
                      <td>
                        <input
                          defaultValue={admin.username}
                          onBlur={(e) => {
                            if (e.target.value && e.target.value !== admin.username) {
                              handleUpdateAdminField(admin.username, {
                                newUsername: e.target.value,
                              });
                            }
                          }}
                        />
                      </td>
                      <td>
                        <input
                          defaultValue={admin.role}
                          onBlur={(e) => {
                            if (e.target.value && e.target.value !== admin.role) {
                              handleUpdateAdminField(admin.username, { role: e.target.value });
                            }
                          }}
                        />
                      </td>
                      <td>{admin.createdAt ? new Date(admin.createdAt).toLocaleString() : '—'}</td>
                      <td>
                        <button type="button" onClick={() => handleDeleteAdmin(admin.username)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        {/* Add Movie */}
        <div id="addMovie" className={`panel form-container ${activePanel === 'addMovie' ? 'active' : ''}`}>
          <AddMoviePanel username={username} locked={isLocked('addMovie')} />
        </div>

        {/* Add Series */}
        <div id="addSeries" className={`panel form-container ${activePanel === 'addSeries' ? 'active' : ''}`}>
          <AddSeriesPanel username={username} locked={isLocked('addSeries')} />
        </div>

        {/* Generate JSON */}
        <div id="generateJSON" className={`panel form-container ${activePanel === 'generateJSON' ? 'active' : ''}`}>
          {isLocked('generateJSON') ? (
            <p style={{ color: 'red' }}>❌ You don’t have access to generate JSON.</p>
          ) : (
            <>
              <h2>Merge JSON</h2>
              <textarea
                id="input"
                placeholder="Paste JSON here..."
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
              />
              <button type="button" onClick={handleFormatJSON}>
                Format JSON
              </button>
              <pre id="output">{jsonOutput}</pre>
            </>
          )}
        </div>

        {/* Edit Movie */}
        <div id="editMovie" className={`panel form-container ${activePanel === 'editMovie' ? 'active' : ''}`}>
          <EditMoviePanel active={activePanel === 'editMovie'} locked={isLocked('editMovie')} />
        </div>

        {/* Delete Movie */}
        <div id="deleteMovie" className={`panel form-container ${activePanel === 'deleteMovie' ? 'active' : ''}`}>
          <DeleteMoviePanel
            active={activePanel === 'deleteMovie'}
            username={username}
            locked={isLocked('deleteMovie')}
          />
        </div>

        {/* Delete Series */}
        <div id="deleteSeries" className={`panel form-container ${activePanel === 'deleteSeries' ? 'active' : ''}`}>
          <DeleteSeriesPanel
            active={activePanel === 'deleteSeries'}
            locked={isLocked('deleteSeries')}
          />
        </div>

        {/* Analytics */}
        <div
          id="analyticsDashboard"
          className={`panel form-container ${activePanel === 'analyticsDashboard' ? 'active' : ''}`}
        >
          {isLocked('analyticsDashboard') ? (
            <p style={{ color: 'red' }}>❌ You don’t have access to analytics.</p>
          ) : (
            <>
              <h2>📊 Site Analytics</h2>
              <p>
                Total Movies: <strong id="totalMovies">{stats.totalMovies}</strong>
              </p>
              <p>
                Total Series: <strong id="totalSeries">{stats.totalSeries}</strong>
              </p>
              <p>
                Total Admins: <strong id="totalAdmins">{stats.totalAdmins}</strong>
              </p>
              <p>
                Logins (Past 7 days): <strong id="recentLogins">{stats.recentLogins}</strong>
              </p>
            </>
          )}
        </div>

        {/* AI Usage & Chat History */}
        <div
          id="aiUsage"
          className={`panel form-container ${activePanel === 'aiUsage' ? 'active' : ''}`}
        >
          <AiUsagePanel
            active={activePanel === 'aiUsage'}
            role={role}
            locked={isLocked('aiUsage')}
          />
        </div>

        {/* Backup & Export */}
        <div id="backupExport" className={`panel form-container ${activePanel === 'backupExport' ? 'active' : ''}`}>
          {isLocked('backupExport') ? (
            <p style={{ color: 'red' }}>❌ You don’t have access to backup & export.</p>
          ) : (
            <>
              <h2>📥 Backup & Export Data</h2>
              <ul>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerAuthenticatedDownload('sessions', 'sessions.json')}
                  >
                    Download Sessions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerAuthenticatedDownload('movies', 'movies.json')}
                  >
                    Download Movies
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerAuthenticatedDownload('series', 'series.json')}
                  >
                    Download Series
                  </button>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => triggerAuthenticatedDownload('zip', 'moviemania_backup.zip')}
              >
                📦 Download Full Backup
              </button>
            </>
          )}
        </div>

        {/* Notifications */}
        <div id="notifications" className={`panel form-container ${activePanel === 'notifications' ? 'active' : ''}`}>
          {isLocked('notifications') ? (
            <p style={{ color: 'red' }}>❌ You don’t have access to notifications.</p>
          ) : (
            <>
              <h2>🔔 System Notifications</h2>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <button
                  type="button"
                  onClick={handleDeleteSelectedNotifications}
                  className="danger-button"
                >
                  🗑 Delete Selected Messages
                </button>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  Select All
                  <input
                    type="checkbox"
                    id="selectAllCheckbox"
                    checked={
                      notifications.length > 0 && selectedNotifs.length === notifications.length
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedNotifs(notifications.map((n) => n.timestamp));
                      } else {
                        setSelectedNotifs([]);
                      }
                    }}
                  />
                </label>
              </div>
              <div id="notif_entries" className="notification-list">
                {notifications.length === 0 ? (
                  <p>No notifications.</p>
                ) : (
                  notifications.map((n, idx) => (
                    <div key={n._id || `${n.timestamp}-${idx}`} className="notification-item">
                      <div className="notif-row">
                        <span className="notif-text">
                          [{new Date(n.timestamp).toLocaleString()}] {n.message}
                        </span>
                        <input
                          type="checkbox"
                          className="notif-checkbox"
                          checked={selectedNotifs.includes(n.timestamp)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedNotifs((prev) => [...prev, n.timestamp]);
                            } else {
                              setSelectedNotifs((prev) => prev.filter((t) => t !== n.timestamp));
                            }
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Change Password */}
        <div
          id="changePassword"
          className={`panel form-container ${activePanel === 'changePassword' ? 'active' : ''}`}
        >
          {isLocked('changePassword') ? (
            <p style={{ color: 'red' }}>❌ You don’t have access to change password.</p>
          ) : (
            <>
              <h2>Change Admin Password</h2>
              <input
                id="targetUsername"
                placeholder="Username"
                value={pwTargetUser}
                onChange={(e) => setPwTargetUser(e.target.value)}
              />
              <input
                id="newPassword"
                placeholder="New Password"
                type="password"
                value={pwNewPassword}
                onChange={(e) => setPwNewPassword(e.target.value)}
              />
              <button type="button" onClick={handleChangePassword}>
                Change Password
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminModalProvider>
      <AdminDashboardContent />
    </AdminModalProvider>
  );
}
