import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    document.title = 'Contact MovieMania';
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowPopup(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      <Header />

      <main className="contact-section">
        <section className="contact-container">
          <h2>Contact Us</h2>
          <p>We&apos;d love to hear from you! Use the form below to send feedback or movie requests.</p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <label htmlFor="name">Your Name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="John Doe"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label htmlFor="email">Your Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="john@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              placeholder="Type your message here..."
              rows="6"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></textarea>

            <button type="submit" className="contact-btn">
              Send Message
            </button>
          </form>
        </section>
      </main>

      <Footer />

      {showPopup && (
        <div
          id="successPopup"
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPopup(false);
          }}
        >
          <div className="bg-[#1e1e1e] text-white p-6 rounded-lg shadow-lg text-center max-w-sm mx-4">
            <h3 className="text-lg font-bold text-red-500 mb-2">Thank You!</h3>
            <p>Your response has been received. We’ll get back to you soon.</p>
            <button
              id="closePopup"
              type="button"
              onClick={() => setShowPopup(false)}
              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
