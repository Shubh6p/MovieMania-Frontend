import { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function FollowPage() {
  useEffect(() => {
    document.title = 'Follow Us - MovieMania';
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow follow-section">
        <section className="follow-container">
          <h2>Follow MovieMania</h2>
          <p>
            Stay connected with us on social media for the latest updates, movie releases, and
            exclusive content!
          </p>

          <div className="social-links grid grid-cols-2 md:grid-cols-4 gap-4 justify-center">
            <a
              href="https://instagram.com/ab_Html"
              className="social-btn instagram"
              target="_blank"
              rel="noreferrer"
            >
              Instagram
            </a>
            <a
              href="https://t.me/MovieMania_Html"
              className="social-btn telegram"
              target="_blank"
              rel="noreferrer"
            >
              Telegram
            </a>
            <a href="#" className="social-btn whatsapp" target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href="#" className="social-btn facebook" target="_blank" rel="noreferrer">
              Facebook
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
