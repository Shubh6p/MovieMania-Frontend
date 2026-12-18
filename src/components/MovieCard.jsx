import { Link } from 'react-router-dom';

export function SkeletonCard() {
  return (
    <div className="movie-card skeleton">
      <div className="sk-poster"></div>
      <div className="sk-title"></div>
      <div className="sk-meta"></div>
    </div>
  );
}

export default function MovieCard({ movie }) {
  return (
    <div className="movie-card" data-category={(movie.category || []).join(',')}>
      <Link to={`/movie/?id=${movie._id}`}>
        <img
          src={movie.poster || movie.image}
          alt={`${movie.title} poster`}
          loading="lazy"
        />
        <h3>{movie.title}</h3>
        <p>{movie.details}</p>
      </Link>
    </div>
  );
}
