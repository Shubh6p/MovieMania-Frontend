import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import LoadingOverlay from '../components/LoadingOverlay';
import MovieCard, { SkeletonCard } from '../components/MovieCard';
import Pagination from '../components/Pagination';
import { getMovies } from '../services/api';

const ITEMS_PER_PAGE = 20;

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const category = (searchParams.get('category') || '').toLowerCase();
  const filter = (searchParams.get('filter') || '').toLowerCase();

  const [allMovies, setAllMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await getMovies();
      setAllMovies(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load movies:', err);
      setError(true);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    setCurrentPage(1);
  }, [category, filter]);

  const filteredMovies = useMemo(() => {
    return allMovies.filter((movie) => {
      const categories = Array.isArray(movie.category)
        ? movie.category.map((c) => c.toLowerCase())
        : typeof movie.category === 'string'
        ? [movie.category.toLowerCase()]
        : [];
      const matchesCategory = !category || categories.includes(category);
      const matchesFilter = !filter || categories.includes(filter);
      return matchesCategory && matchesFilter;
    });
  }, [allMovies, category, filter]);

  const paginatedMovies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredMovies.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredMovies, currentPage]);

  return (
    <>
      <Header />
      <SearchBar movies={allMovies} />
      <LoadingOverlay visible={loading} error={error} onRetry={loadMovies} />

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
    </>
  );
}
