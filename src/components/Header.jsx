import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const WEB_SERIES_LINKS = [
  { label: 'Netflix', to: '/home/?category=netflix' },
  { label: 'Prime Video', to: '/home/?category=prime-video' },
  { label: 'Indian', to: '/home/?category=indian-web-series' },
  { label: 'Foreign', to: '/home/?category=foreign-web-series' },
];

const GENRE_LINKS = [
  { label: 'Action', to: '/home/?category=action' },
  { label: 'Thriller', to: '/home/?category=thriller' },
  { label: 'Horror', to: '/home/?category=horror' },
  { label: 'Crime', to: '/home/?category=crime' },
  { label: 'Sci-Fi', to: '/home/?category=sci-fi' },
  { label: 'Comedy', to: '/home/?category=comedy' },
  { label: 'Drama', to: '/home/?category=drama' },
  { label: 'Romance', to: '/home/?category=romance' },
  { label: 'Fantasy', to: '/home/?category=fantasy' },
  { label: 'Documentry', to: '/home/?category=documentry' },
  { label: 'Adventure', to: '/home/?category=adventure' },
  { label: 'Mystery', to: '/home/?category=mystery' },
  { label: 'Heist', to: '/home/?category=heist' },
  { label: 'History', to: '/home/?category=history' },
  { label: 'Nudity', to: '/home/?category=nudity' },
];

export default function Header({ hideDonate = false }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    function handleDocClick(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  const handleDropdownToggle = (name, e) => {
    e.preventDefault();
    if (window.innerWidth <= 768) {
      setOpenDropdown((prev) => (prev === name ? null : name));
    }
  };

  return (
    <header ref={navRef}>
      <h1>
        <Link to="/home/">MovieMania</Link>
      </h1>
      <nav className="main-nav">
        <ul className="nav-menu">
          <li>
            <Link to="/home/">Home</Link>
          </li>
          <li>
            <Link to="/category/?category=anime">Anime</Link>
          </li>
          <li>
            <Link to="/category/?category=movie">Movies</Link>
          </li>

          <li
            className={`dropdown ${openDropdown === 'series' ? 'active' : ''}`}
            onMouseEnter={() => {
              if (window.innerWidth > 768) setOpenDropdown('series');
            }}
            onMouseLeave={() => {
              if (window.innerWidth > 768) setOpenDropdown(null);
            }}
          >
            <a href="#" onClick={(e) => handleDropdownToggle('series', e)}>
              Web Series
            </a>
            <ul className="dropdown-menu">
              {WEB_SERIES_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={() => setOpenDropdown(null)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          <li
            className={`dropdown ${openDropdown === 'genre' ? 'active' : ''}`}
            onMouseEnter={() => {
              if (window.innerWidth > 768) setOpenDropdown('genre');
            }}
            onMouseLeave={() => {
              if (window.innerWidth > 768) setOpenDropdown(null);
            }}
          >
            <a href="#" onClick={(e) => handleDropdownToggle('genre', e)}>
              Genre
            </a>
            <ul className="dropdown-menu">
              {GENRE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={() => setOpenDropdown(null)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          {!hideDonate && (
            <li>
              <Link to="/donate/">Donate</Link>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
