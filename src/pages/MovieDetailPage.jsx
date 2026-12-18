import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import SocialIcons from '../components/SocialIcons';
import { getMovies } from '../services/api';

function formatTrailerUrl(rawUrl) {
  if (!rawUrl) return '';
  return rawUrl.includes('watch?v=') ? rawUrl.replace('watch?v=', 'embed/') : rawUrl;
}

export default function MovieDetailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const movieId = searchParams.get('id');

  const [allMovies, setAllMovies] = useState([]);
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getMovies()
      .then((movies) => {
        if (cancelled) return;
        const list = Array.isArray(movies) ? movies : [];
        setAllMovies(list);
        const found = list.find((m) => m._id === movieId || m.id === movieId);
        if (!found) {
          navigate('/404', { replace: true });
          return;
        }
        setMovie(found);
        document.title = `${found.title} - MovieMania`;
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading movie details:', err);
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [movieId, navigate]);

  const handleDownloadClick = (url, e) => {
    if (!url || url === '#') {
      e.preventDefault();
      alert('Download link not available yet');
    }
  };

  return (
    <>
      <Header />
      <SearchBar movies={allMovies} placeholder="Search for movies..." />

      <section className="container">
        {loading ? (
          <div className="text-center py-12 text-gray-400 w-full">Loading movie details...</div>
        ) : (
          movie && (
            <>
              <img
                id="poster"
                src={movie.poster || movie.image || ''}
                alt={`${movie.title || 'Movie'} Poster`}
              />
              <div className="text-content">
                <h1 id="title">{movie.title}</h1>
                <p>
                  <strong>Release Date:</strong>{' '}
                  <span id="release">{movie.releaseDate || 'N/A'}</span>
                </p>
                <p>
                  <strong>Rating:</strong> <span id="rating">{movie.rating || 'N/A'}</span>
                </p>
                <p>
                  <strong>Languages:</strong>{' '}
                  <span id="languages">{movie.languages || 'N/A'}</span>
                </p>
                <p>
                  <strong>Countries:</strong>{' '}
                  <span id="countries">{movie.countries || 'N/A'}</span>
                </p>
                <p>
                  <strong>Summary:</strong> <span id="summary">{movie.summary || ''}</span>
                </p>
              </div>
            </>
          )
        )}
      </section>

      {movie && (
        <>
          <div className="link-container">
            <h2>Download Links</h2>
            <div className="download-links">
              <a
                id="link480"
                href={movie.downloads?.['480p'] || '#'}
                className="download-button"
                target="_blank"
                rel="noreferrer"
                onClick={(e) => handleDownloadClick(movie.downloads?.['480p'], e)}
              >
                480p
              </a>
              <a
                id="link720"
                href={movie.downloads?.['720p'] || '#'}
                className="download-button"
                target="_blank"
                rel="noreferrer"
                onClick={(e) => handleDownloadClick(movie.downloads?.['720p'], e)}
              >
                720p
              </a>
              <a
                id="link1080"
                href={movie.downloads?.['1080p'] || '#'}
                className="download-button"
                target="_blank"
                rel="noreferrer"
                onClick={(e) => handleDownloadClick(movie.downloads?.['1080p'], e)}
              >
                1080p
              </a>
            </div>
          </div>

          <div className="trailer-container" style={{ maxWidth: '400px', margin: '2rem auto' }}>
            <h2 style={{ textAlign: 'center' }}>Watch Trailer</h2>
            <div
              id="trailerEmbed"
              style={{ marginTop: '1rem', aspectRatio: '16 / 9', background: '#000' }}
            >
              <iframe
                src={formatTrailerUrl(movie.trailer)}
                title={`${movie.title} Trailer`}
                style={{ width: '100%', height: '100%' }}
                frameBorder="0"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </>
      )}

      <SocialIcons />
      <Footer />
    </>
  );
}
