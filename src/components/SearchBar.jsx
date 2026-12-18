import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getMovies } from '../services/api';

export default function SearchBar({
  movies: externalMovies,
  className = 'search-bar',
  placeholder = 'Search for a movie...',
  showIcon = false,
}) {
  const [query, setQuery] = useState('');
  const [allMovies, setAllMovies] = useState(externalMovies || []);
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (externalMovies && externalMovies.length > 0) {
      setAllMovies(externalMovies);
      return;
    }
    let cancelled = false;
    getMovies()
      .then((data) => {
        if (!cancelled) setAllMovies(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Error loading search data:', err));
    return () => {
      cancelled = true;
    };
  }, [externalMovies]);

  useEffect(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    const timer = setTimeout(() => {
      const matched = allMovies.filter(
        (m) =>
          (m.title && m.title.toLowerCase().includes(trimmed)) ||
          (m.details && m.details.toLowerCase().includes(trimmed))
      );
      setResults(matched);
      setIsOpen(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, allMovies]);

  useEffect(() => {
    function handleDocClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  return (
    <form className={className} onSubmit={(e) => e.preventDefault()} ref={containerRef}>
      <div className="relative w-full">
        {showIcon && (
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"></i>
        )}
        <input
          type="text"
          id="searchInput"
          placeholder={placeholder}
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
          style={showIcon ? { paddingLeft: '2.5rem' } : undefined}
        />
      </div>
      <div
        id="searchResults"
        className="results-dropdown"
        style={{ display: isOpen ? 'block' : 'none' }}
      >
        {isOpen && results.length === 0 ? (
          <div className="no-results">No matching movies found.</div>
        ) : (
          results.map((movie) => (
            <div key={movie._id || movie.id} className="result-item">
              <Link
                to={`/movie/?id=${movie._id}`}
                className="result-link"
                onClick={() => setIsOpen(false)}
              >
                <div className="result-poster">
                  <img src={movie.poster || movie.image} alt={movie.title} />
                </div>
                <div className="result-details">
                  <strong>{movie.title}</strong>
                  {movie.details && <p>{movie.details}</p>}
                </div>
              </Link>
            </div>
          ))
        )}
      </div>
    </form>
  );
}
