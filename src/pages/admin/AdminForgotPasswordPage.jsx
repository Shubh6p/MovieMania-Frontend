import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function AdminForgotPasswordPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [passwordType, setPasswordType] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = 'Forgot Password - MovieMania';
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !passwordType) {
      setStatusMessage('Please fill in all fields.');
      return;
    }

    setStatusMessage('Submitting request...');
    setTimeout(() => {
      setSubmitted(true);
    }, 2000);
  };

  return (
    <div
      className="flex justify-center items-center h-screen p-6 relative bg-gradient-to-r from-purple-700 via-indigo-800 to-blue-900"
      style={{
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <style>{`
        @keyframes fpGradientAnimation {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes fpFadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fp-form-card {
          animation: fpFadeInUp 0.6s ease-out forwards;
        }
      `}</style>

      {!submitted ? (
        <div className="fp-form-card bg-gray-800 p-8 rounded-3xl shadow-2xl max-w-md w-full space-y-8">
          <div className="text-center mb-6">
            <img
              src="/admin/assets/moviemania-logo.png"
              alt="MovieMania Logo"
              className="w-20 mx-auto"
            />
          </div>

          <h2 className="text-3xl text-center text-red-500 font-semibold mb-6">Forgot Password</h2>

          <form id="forgotPasswordForm" onSubmit={handleSubmit} className="space-y-6">
            <p className="text-gray-400 text-center">
              Enter your details to request a password reset or retrieve your credentials.
            </p>

            <div>
              <input
                type="text"
                id="fullName"
                placeholder="Full Name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-6 py-3 bg-gray-700 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder-gray-400 transition duration-300"
              />
            </div>

            <div>
              <input
                type="email"
                id="email"
                placeholder="Email Address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-3 bg-gray-700 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder-gray-400 transition duration-300"
              />
            </div>

            <div>
              <select
                id="passwordType"
                name="passwordType"
                required
                value={passwordType}
                onChange={(e) => setPasswordType(e.target.value)}
                className="w-full px-6 py-3 bg-gray-700 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder-gray-400 transition duration-300"
              >
                <option value="">Select Password Type</option>
                <option value="new">New Password</option>
                <option value="existing">Existing Password</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition duration-300 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Submit Request
            </button>
          </form>

          {statusMessage && (
            <div id="statusMessage" className="text-center mt-4 text-lg font-medium text-gray-400">
              {statusMessage}
            </div>
          )}

          <div className="text-center text-sm text-gray-400 mt-6">
            <p>
              Remembered your password?{' '}
              <Link to="/admin/login/" className="text-blue-500 hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </div>
      ) : (
        <div
          id="popupMessage"
          className="bg-[#4caf50] text-white p-8 rounded-2xl shadow-2xl text-center max-w-md w-full"
        >
          <h3 className="font-medium text-2xl mb-4">Request Submitted</h3>
          <p className="text-base mb-5">
            Your request is being reviewed by the owner. You will receive your credentials soon.
          </p>
          <Link
            to="/admin/login/"
            className="mt-4 inline-block py-2 px-6 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition duration-300"
          >
            Go Back to Login
          </Link>
        </div>
      )}
    </div>
  );
}
