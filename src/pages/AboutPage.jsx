import { useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About MovieMania';
  }, []);

  return (
    <>
      <Header />
      <main className="about-section">
        <section className="about-container">
          <h2>About MovieMania</h2>
          <p>
            MovieMania is your one-stop destination for discovering and exploring a wide range of
            movies from all genres, countries, and eras.
          </p>
          <p>
            Our mission is to create a curated movie hub where people can easily search, browse,
            and discover top-quality films without distractions or unnecessary clutter.
          </p>
          <p>
            All data is handpicked and designed to offer an optimal browsing experience with
            responsive design and fast-loading features.
          </p>
          <h3>Features</h3>
          <ul>
            <li>⚡ Lightning-fast search experience</li>
            <li>🎯 Easy pagination and responsive layout</li>
            <li>🎬 Clean and minimal design focused on content</li>
            <li>🌓 Dark mode aesthetic for cinematic feel</li>
          </ul>
          <h3>Contact</h3>
          <p>
            Email us at <a href="mailto:MovieMania.html@proton.me">support@MovieMania.com</a>.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
