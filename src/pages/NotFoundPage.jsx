import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found - MovieMania';
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="about-section flex-grow flex items-center justify-center py-12 px-6">
        <div className="about-container max-w-[600px] w-full text-center relative overflow-hidden transition-all duration-300 flex flex-col items-center">
          <div className="text-red-600 text-6xl mb-4 animate-pulse">
            <i className="fa-solid fa-video-slash"></i>
          </div>

          <h2
            className="text-8xl sm:text-9xl font-black text-red-600 mb-2"
            style={{
              fontFamily: "'Special Elite', cursive",
              textShadow: '2px 2px 4px rgba(0,0,0,0.6)',
            }}
          >
            404
          </h2>

          <h3 className="text-2xl sm:text-3xl font-bold mb-4 tracking-wide text-white">
            Scene Not Found!
          </h3>

          <p className="text-gray-400 mb-8 leading-relaxed text-sm sm:text-base max-w-md mx-auto">
            Lights out! The page you are looking for has been cut from the final edit, or it was
            never filmed. Let&apos;s find you another blockbuster!
          </p>

          <SearchBar
            className="search-bar mb-8 w-full max-w-[400px]"
            placeholder="Search for another movie..."
            showIcon
          />

          <div className="flex flex-wrap justify-center gap-4 w-full mt-2">
            <Link
              to="/home/"
              className="download-button inline-flex items-center justify-center !text-white !no-underline"
              style={{ margin: 0 }}
            >
              <i className="fa-solid fa-house mr-2"></i> Go Back Home
            </Link>
            <Link
              to="/category/?category=movie"
              className="download-button inline-flex items-center justify-center !bg-[#333] !text-white !no-underline hover:!bg-white hover:!text-red-600"
              style={{ margin: 0 }}
            >
              <i className="fa-solid fa-clapperboard mr-2"></i> Browse Movies
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
