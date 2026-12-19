import { useState, useEffect } from 'react';
import {
  getMovies,
  getAllSeries,
  uploadPoster,
  addMovie,
  updateMovie,
  deleteMovie,
  deleteSeries,
} from '../../services/api';
import { useAdminModal } from './AdminModal';

const EMPTY_MOVIE_FORM = {
  id: '',
  title: '',
  category: '',
  details: '',
  releaseDate: '',
  summary: '',
  rating: '',
  languages: '',
  countries: '',
  trailer: '',
  link480: '',
  link720: '',
  link1080: '',
};

export function AddMoviePanel({ username, locked }) {
  const { showAlert } = useAdminModal();
  const [form, setForm] = useState(EMPTY_MOVIE_FORM);
  const [posterFile, setPosterFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [output, setOutput] = useState('');

  if (locked) {
    return <p style={{ color: 'red' }}>❌ You don’t have access to add movies.</p>;
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setPosterFile(file || null);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewUrl(ev.target?.result || '');
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl('');
    }
  };

  const handleSave = async () => {
    try {
      let posterPath = '';
      if (posterFile) {
        posterPath = await uploadPoster(posterFile);
      }

      const categories = form.category
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const movieObj = {
        id: form.id.trim(),
        title: form.title.trim(),
        category: categories,
        details: form.details.trim(),
        image: posterPath,
        poster: posterPath,
        url: `movie/?id=${form.id.trim()}`,
        releaseDate: form.releaseDate.trim(),
        summary: form.summary.trim(),
        rating: form.rating.trim(),
        languages: form.languages.trim(),
        countries: form.countries.trim(),
        trailer: form.trailer.trim(),
        downloads: {
          '480p': form.link480.trim(),
          '720p': form.link720.trim(),
          '1080p': form.link1080.trim(),
        },
        addedBy: username || 'unknown',
      };

      const saved = await addMovie(movieObj);
      setOutput(JSON.stringify(saved, null, 2));
      await showAlert('✅ Movie added successfully!');
      setForm(EMPTY_MOVIE_FORM);
      setPosterFile(null);
      setPreviewUrl('');
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <h2>Add New Movie</h2>
      <input
        id="id"
        placeholder="e.g., inception"
        value={form.id}
        onChange={(e) => setForm({ ...form, id: e.target.value })}
      />
      <input
        id="title"
        placeholder="e.g., Inception"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <input
        id="category"
        placeholder="e.g., movie,hollywood,action"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      />
      <input
        id="details"
        placeholder="e.g., Dual Audio Movie 480p | 720p | 1080p"
        value={form.details}
        onChange={(e) => setForm({ ...form, details: e.target.value })}
      />
      <input type="file" id="posterInput" onChange={handleFileChange} />
      {previewUrl && <img id="posterPreview" className="preview" src={previewUrl} alt="Preview" />}
      <input
        id="releaseDate"
        placeholder="e.g., July 16, 2010"
        value={form.releaseDate}
        onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
      />
      <textarea
        id="summary"
        value={form.summary}
        onChange={(e) => setForm({ ...form, summary: e.target.value })}
      />
      <input
        id="rating"
        placeholder="e.g., 8.8"
        value={form.rating}
        onChange={(e) => setForm({ ...form, rating: e.target.value })}
      />
      <input
        id="languages"
        placeholder="e.g., English, Hindi"
        value={form.languages}
        onChange={(e) => setForm({ ...form, languages: e.target.value })}
      />
      <input
        id="countries"
        placeholder="e.g., USA"
        value={form.countries}
        onChange={(e) => setForm({ ...form, countries: e.target.value })}
      />
      <input
        id="trailer"
        placeholder="https://www.youtube.com/embed/YoHD9XEInc0"
        value={form.trailer}
        onChange={(e) => setForm({ ...form, trailer: e.target.value })}
      />
      <input
        id="link480"
        placeholder="Download 480p"
        value={form.link480}
        onChange={(e) => setForm({ ...form, link480: e.target.value })}
      />
      <input
        id="link720"
        placeholder="Download 720p"
        value={form.link720}
        onChange={(e) => setForm({ ...form, link720: e.target.value })}
      />
      <input
        id="link1080"
        placeholder="Download 1080p"
        value={form.link1080}
        onChange={(e) => setForm({ ...form, link1080: e.target.value })}
      />
      <button type="button" onClick={handleSave}>
        Save to Server
      </button>
      <pre id="output">{output}</pre>
    </>
  );
}

export function EditMoviePanel({ active, locked }) {
  const { showAlert } = useAdminModal();
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(EMPTY_MOVIE_FORM);
  const [posterFile, setPosterFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!active || locked) return;
    getMovies()
      .then((data) => setMovies(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Failed to load movies for edit:', err));
  }, [active, locked]);

  if (locked) {
    return <p style={{ color: 'red' }}>❌ You don’t have access to edit movies.</p>;
  }

  const filteredMovies = movies.filter(
    (m) =>
      !searchTerm.trim() ||
      (m.title && m.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.id && m.id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSelectMovie = (id) => {
    setSelectedId(id);
    const movie = movies.find((m) => m.id === id);
    if (!movie) {
      setForm(EMPTY_MOVIE_FORM);
      setPreviewUrl('');
      return;
    }
    setForm({
      id: movie.id || '',
      title: movie.title || '',
      category: Array.isArray(movie.category) ? movie.category.join(', ') : movie.category || '',
      details: movie.details || '',
      releaseDate: movie.releaseDate || '',
      summary: movie.summary || '',
      rating: movie.rating || '',
      languages: movie.languages || '',
      countries: movie.countries || '',
      trailer: movie.trailer || '',
      link480: movie.downloads?.['480p'] || '',
      link720: movie.downloads?.['720p'] || '',
      link1080: movie.downloads?.['1080p'] || '',
    });
    setPreviewUrl(movie.poster || movie.image || '');
    setPosterFile(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setPosterFile(file || null);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewUrl(ev.target?.result || '');
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEdits = async () => {
    if (!selectedId) {
      showAlert('Please select a movie to edit.');
      return;
    }
    try {
      let posterUrl = previewUrl;
      if (posterFile) {
        posterUrl = await uploadPoster(posterFile);
      }

      const updatedMovie = {
        title: form.title.trim(),
        category: form.category
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        details: form.details.trim(),
        releaseDate: form.releaseDate.trim(),
        summary: form.summary.trim(),
        rating: form.rating.trim(),
        languages: form.languages.trim(),
        countries: form.countries.trim(),
        trailer: form.trailer.trim(),
        downloads: {
          '480p': form.link480.trim(),
          '720p': form.link720.trim(),
          '1080p': form.link1080.trim(),
        },
        ...(posterUrl ? { poster: posterUrl, image: posterUrl } : {}),
      };

      const msg = await updateMovie(selectedId, updatedMovie);
      await showAlert(msg);
      setSelectedId('');
      setForm(EMPTY_MOVIE_FORM);
      setPreviewUrl('');
      setPosterFile(null);
      const refreshed = await getMovies();
      setMovies(Array.isArray(refreshed) ? refreshed : []);
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <h2>✏️ Edit Existing Movie</h2>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <input
          id="searchMovieInput"
          placeholder="Search by ID or title"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button
          type="button"
          style={{ marginTop: '0.5rem', whiteSpace: 'nowrap' }}
          onClick={() => {
            if (filteredMovies.length > 0) {
              handleSelectMovie(filteredMovies[0].id);
            }
          }}
        >
          Search
        </button>
      </div>

      <select
        id="movieSelect"
        value={selectedId}
        onChange={(e) => handleSelectMovie(e.target.value)}
      >
        <option value="">-- Select a Movie --</option>
        {filteredMovies.map((m) => (
          <option key={m._id || m.id} value={m.id}>
            {m.title} ({m.id})
          </option>
        ))}
      </select>

      <input
        id="editTitle"
        placeholder="Title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <input
        id="editCategory"
        placeholder="Category"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      />
      <input
        id="editDetails"
        placeholder="Details"
        value={form.details}
        onChange={(e) => setForm({ ...form, details: e.target.value })}
      />
      <input
        id="editReleaseDate"
        placeholder="Release Date"
        value={form.releaseDate}
        onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
      />
      <textarea
        id="editSummary"
        placeholder="Summary"
        value={form.summary}
        onChange={(e) => setForm({ ...form, summary: e.target.value })}
      />
      <input
        id="editRating"
        placeholder="Rating"
        value={form.rating}
        onChange={(e) => setForm({ ...form, rating: e.target.value })}
      />
      <input
        id="editLanguages"
        placeholder="Languages"
        value={form.languages}
        onChange={(e) => setForm({ ...form, languages: e.target.value })}
      />
      <input
        id="editCountries"
        placeholder="Countries"
        value={form.countries}
        onChange={(e) => setForm({ ...form, countries: e.target.value })}
      />
      <input
        id="editTrailer"
        placeholder="Trailer Link"
        value={form.trailer}
        onChange={(e) => setForm({ ...form, trailer: e.target.value })}
      />
      <input
        id="editLink480"
        placeholder="Download 480p"
        value={form.link480}
        onChange={(e) => setForm({ ...form, link480: e.target.value })}
      />
      <input
        id="editLink720"
        placeholder="Download 720p"
        value={form.link720}
        onChange={(e) => setForm({ ...form, link720: e.target.value })}
      />
      <input
        id="editLink1080"
        placeholder="Download 1080p"
        value={form.link1080}
        onChange={(e) => setForm({ ...form, link1080: e.target.value })}
      />
      <input type="file" id="editPosterInput" onChange={handleFileChange} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
        {previewUrl && (
          <img id="editPosterPreview" className="preview" src={previewUrl} alt="Poster" style={{ marginTop: 0 }} />
        )}
        <button type="button" onClick={handleSaveEdits} style={{ marginTop: 0 }}>
          💾 Save Changes
        </button>
      </div>
    </>
  );
}

export function DeleteMoviePanel({ active, username, locked }) {
  const { showAlert, showConfirm } = useAdminModal();
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    if (!active || locked) return;
    getMovies()
      .then((data) => setMovies(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Failed to load movies for delete:', err));
  }, [active, locked]);

  if (locked) {
    return <p style={{ color: 'red' }}>❌ You don’t have access to delete movies.</p>;
  }

  const filtered = movies.filter(
    (m) => !search.trim() || (m.title && m.title.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDelete = async () => {
    if (!selectedId) {
      showAlert('Please select a movie.');
      return;
    }
    const confirmed = await showConfirm(`Are you sure you want to delete movie "${selectedId}"?`);
    if (!confirmed) return;
    try {
      const data = await deleteMovie(selectedId, username);
      await showAlert(data.message || data.error || 'Movie deleted.');
      setSelectedId('');
      const refreshed = await getMovies();
      setMovies(Array.isArray(refreshed) ? refreshed : []);
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <h2>🗑 Delete Movie</h2>
      <input
        type="text"
        id="searchMovieInputDelete"
        placeholder="Search by Movie Title"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
        id="movieSelectDelete"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
      >
        <option value="">-- Select a Movie --</option>
        {filtered.map((m) => (
          <option key={m._id || m.id} value={m.id}>
            {m.title} ({m.id})
          </option>
        ))}
      </select>
      <button type="button" onClick={handleDelete}>
        Delete Movie
      </button>
    </>
  );
}

export function DeleteSeriesPanel({ active, locked }) {
  const { showAlert, showConfirm } = useAdminModal();
  const [seriesList, setSeriesList] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    if (!active || locked) return;
    getAllSeries()
      .then((data) => setSeriesList(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Failed to load series for delete:', err));
  }, [active, locked]);

  if (locked) {
    return <p style={{ color: 'red' }}>❌ You don’t have access to delete series.</p>;
  }

  const filtered = seriesList.filter(
    (s) => !search.trim() || (s.title && s.title.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDelete = async () => {
    if (!selectedId) {
      showAlert('Please select a series.');
      return;
    }
    const confirmed = await showConfirm(`Are you sure you want to delete series "${selectedId}"?`);
    if (!confirmed) return;
    try {
      const data = await deleteSeries(selectedId);
      await showAlert(data.message || data.error || 'Series deleted.');
      setSelectedId('');
      const refreshed = await getAllSeries();
      setSeriesList(Array.isArray(refreshed) ? refreshed : []);
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <h2>🗑 Delete Series</h2>
      <input
        type="text"
        id="searchSeriesInput"
        placeholder="Search by Series Title"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
        id="seriesSelectDelete"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
      >
        <option value="">-- Select a Series --</option>
        {filtered.map((s) => (
          <option key={s._id || s.id} value={s.id}>
            {s.title} ({s.id})
          </option>
        ))}
      </select>
      <button type="button" onClick={handleDelete}>
        Delete Series
      </button>
    </>
  );
}
