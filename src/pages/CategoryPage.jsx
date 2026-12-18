import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import MovieCard, { SkeletonCard } from '../components/MovieCard';
import Pagination from '../components/Pagination';
import { getMovies } from '../services/api';

const ITEMS_PER_PAGE = 20;

const FILTER_PRESETS = {
  anime: [
    { name: 'Hindi', value: 'hindi-dubbed' },
    { name: '[Eng+Jap]', value: 'dual' },
    { name: 'Action', value: 'action' },
    { name: 'Comedy', value: 'comedy' },
    { name: 'Drama', value: 'drama' },
    { name: 'Fantasy', value: 'fantasy' },
    { name: 'Romance', value: 'romance' },
    { name: 'Sci-Fi', value: 'sci-fi' },
    { name: 'Sports', value: 'sports' },
    { name: 'Supernatural', value: 'supernatural' },
    { name: 'Thriller', value: 'thriller' },
    { name: 'Isekai', value: 'isekai' },
    { name: 'Manga', value: 'manga' },
    { name: 'Ecchi', value: 'ecchi' },
    { name: 'Hentai 18+', value: 'hentai' },
  ],
  movie: [
    { name: 'Latest', value: 'latest' },
    { name: 'Bollywood', value: 'bollywood' },
    { name: 'Hollywood', value: 'hollywood' },
    { name: 'Hindi Dubbed', value: 'hindi-dubbed' },
    { name: 'Web Series', value: 'web-series' },
    { name: 'Zombie', value: 'zombie' },
    { name: 'War', value: 'war' },
    { name: 'Magic', value: 'magic' },
    { name: 'Top Rated', value: 'top-rated' },
    { name: 'Adult 18+', value: '18+' },
  ],
};

export default function CategoryPage() {
  const [searchParams] = useSearchParams();
  const currentCategory = (searchParams.get('category') || 'movies').toLowerCase();
  const currentFilter = (searchParams.get('filter') || '').toLowerCase();

  const [allMovies, setAllMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);

  useEffect(() => {
    document.title = 'Category | MovieMania';
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMovies();
      setAllMovies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load category movies:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    setCurrentPage(1);
  }, [currentCategory, currentFilter]);

  const filters = FILTER_PRESETS[currentCategory] || [];
  const visibleFilters = isMobile && !expanded ? filters.slice(0, 5) : filters;

  const filteredMovies = useMemo(() => {
    return allMovies.filter((movie) => {
      const categories = Array.isArray(movie.category)
        ? movie.category.map((c) => c.toLowerCase())
        : typeof movie.category === 'string'
        ? [movie.category.toLowerCase()]
        : [];
      const matchesCategory = !currentCategory || categories.includes(currentCategory);
      const matchesFilter = !currentFilter || categories.includes(currentFilter);
      return matchesCategory && matchesFilter;
    });
  }, [allMovies, currentCategory, currentFilter]);

  const paginatedMovies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredMovies.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredMovies, currentPage]);

  return (
    <div className="bg-[#111] text-white min-h-screen">
      <Header />

      <div
        id="topFilters"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 p-4 bg-[#141414] max-w-6xl mx-auto"
      >
        {visibleFilters.map((f) => (
          <Link
            key={f.value}
            to={`/category/?category=${currentCategory}&filter=${f.value}`}
            className="flex items-center justify-center bg-[#1f1f1f] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#333] hover:text-red-500 transition text-center"
          >
            {f.name}
          </Link>
        ))}

        {isMobile && filters.length > 5 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex items-center justify-center bg-[#1f1f1f] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#333] hover:text-red-500 transition"
          >
            {expanded ? 'Less 🔼' : 'More 🔻'}
          </button>
        )}
      </div>

      <SearchBar movies={allMovies} placeholder="Search for movies..." />

      <section id="moviesContainer" className="movies">
        {loading ? (
          Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => <SkeletonCard key={idx} />)
        ) : filteredMovies.length === 0 ? (
          <p className="no-results">No movies found matching this filter.</p>
        ) : (
          paginatedMovies.map((movie) => (
            <MovieCard key={movie._id || movie.id} movie={movie} />
          ))
        )}
      </section>

      <Pagination
        totalItems={filteredMovies.length}
        itemsPerPage={ITEMS_PER_PAGE}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      <Footer />
    </div>
  );
}
