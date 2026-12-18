import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin Login - MovieMania';
    if (isAuthenticated) {
      navigate('/admin/dashboard/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await login(username.trim(), password);
      if (result.success) {
        navigate('/admin/dashboard/', { replace: true });
      } else {
        setError(result.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Server error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex justify-center items-center p-6 relative h-screen overflow-hidden bg-gradient-to-r from-purple-700 via-indigo-800 to-blue-900"
      style={{
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <style>{`
        @keyframes gradientAnimation {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes moveParticles {
          0% { transform: translate(0, 0); }
          50% { transform: translate(100px, -100px); }
          100% { transform: translate(0, 0); }
        }
        .login-particle {
          position: absolute;
          border-radius: 50%;
          background-color: rgba(255, 255, 255, 0.4);
          animation: moveParticles 5s infinite ease-in-out;
          pointer-events: none;
        }
        .login-card-3d {
          transition: transform 0.6s ease-out, box-shadow 0.6s ease-out;
          transform: perspective(1500px) rotateY(0deg) rotateX(0deg);
        }
        .login-card-3d:hover {
          transform: perspective(1500px) rotateY(15deg) rotateX(10deg);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }
        .login-input-glow {
          padding-left: 44px;
          transition: all 0.3s ease-in-out;
        }
        .login-input-glow:focus {
          padding-left: 54px;
          transform: scale(1.05);
          border: 2px solid #ff4d4f;
          box-shadow: 0 0 8px rgba(255, 77, 79, 0.7);
        }
        @keyframes loginLogoAnimation {
          0% { transform: scale(0.9); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .login-logo {
          animation: loginLogoAnimation 0.4s ease-out forwards;
        }
      `}</style>

      <div className="absolute inset-0 pointer-events-none z-0">
        <div
          className="login-particle"
          style={{ width: 20, height: 20, top: '10%', left: '30%', animationDelay: '0s' }}
        />
        <div
          className="login-particle"
          style={{ width: 15, height: 15, top: '40%', left: '60%', animationDelay: '2s' }}
        />
        <div
          className="login-particle"
          style={{ width: 25, height: 25, top: '70%', left: '80%', animationDelay: '4s' }}
        />
        <div
          className="login-particle"
          style={{ width: 10, height: 10, top: '90%', left: '40%', animationDelay: '1.5s' }}
        />
      </div>

      <div className="bg-gray-800 p-8 rounded-3xl shadow-2xl max-w-md w-full space-y-8 login-card-3d relative z-10">
        <div className="text-center mb-6">
          <img
            src="/admin/assets/moviemania-logo.png"
            alt="MovieMania Logo"
            className="login-logo w-20 mx-auto"
            style={{ width: '80px', height: 'auto' }}
          />
        </div>

        <h2 className="text-4xl text-center text-red-500 font-semibold mb-6">Admin Login</h2>

        <form id="loginForm" onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              id="username"
              placeholder="Username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pr-6 pl-11 py-3 bg-gray-700 text-white border border-gray-600 rounded-xl focus:outline-none placeholder-gray-400 login-input-glow"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              👤
            </span>
          </div>

          <div className="relative">
            <input
              type="password"
              id="password"
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pr-6 pl-11 py-3 bg-gray-700 text-white border border-gray-600 rounded-xl focus:outline-none placeholder-gray-400 login-input-glow"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              🔒
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition duration-300 shadow-lg disabled:opacity-60"
          >
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {error && (
          <div id="error" className="text-red-500 mt-4 text-center text-lg font-medium">
            {error}
          </div>
        )}

        <div className="text-center text-sm text-gray-400 mt-6">
          <p>
            Forgot your password?{' '}
            <Link to="/admin/forgot-password/" className="text-blue-500 hover:underline">
              Reset here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
