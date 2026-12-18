import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function DonatePage() {
  useEffect(() => {
    document.title = 'Donate for MovieMania';
  }, []);

  return (
    <>
      <Header hideDonate />
      <section className="contact-section">
        <div className="contact-container">
          <h2>Support MovieMania ❤️</h2>
          <p>
            If you enjoy our free content and want to help keep MovieMania alive and ad-free,
            consider making a donation. Every contribution, no matter how small, helps us grow.
          </p>

          <h3 style={{ color: '#fff', marginTop: '2rem' }}>Donate via UPI:</h3>
          <p>
            <strong>UPI ID:</strong> <code>moviemania@upi</code>
          </p>

          <div style={{ textAlign: 'center', margin: '2rem 0' }}>
            <img
              src="/assets/donate-qr.jpg"
              alt="Scan to Donate UPI QR"
              style={{
                maxWidth: '250px',
                width: '100%',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                margin: '0 auto',
                display: 'block',
              }}
            />
            <p style={{ marginTop: '0.5rem' }}>Scan this QR code using any UPI app to donate</p>
          </div>

          <p style={{ textAlign: 'center' }}>Thank you for supporting MovieMania! 💙</p>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/home/" className="contact-btn">
              Return to Home
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
