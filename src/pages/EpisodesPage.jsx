import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SocialIcons from '../components/SocialIcons';
import { getSeriesById } from '../services/api';

export default function EpisodesPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const seriesId = searchParams.get('series');
  const quality = searchParams.get('quality') || '480p';

  const [series, setSeries] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Series Page';
    if (!seriesId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getSeriesById(seriesId)
      .then((data) => {
        if (cancelled) return;
        setSeries(data);
        document.title = `${data.title} - MovieMania`;
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching series:', err);
        if (!cancelled) {
          navigate('/404', { replace: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [seriesId, navigate]);

  return (
    <>
      <Header />

      <main className="episode-page">
        <div className="episode-container">
          {!seriesId ? (
            <>
              <h2 id="series-title">Series ID Missing</h2>
              <p id="series-desc" className="series-desc">
                Please provide a valid series ID in the URL.
              </p>
            </>
          ) : loading ? (
            <h2 id="series-title">Loading Series...</h2>
          ) : (
            series && (
              <>
                <h2 id="series-title">
                  {series.title} [{quality}]
                </h2>
                <p id="series-desc" className="series-desc">
                  {series.description || ''}
                </p>

                <div id="episode-list" className="episode-list">
                  {!series.seasons || series.seasons.length === 0 ? (
                    <p className="text-red-500 font-semibold">No seasons available</p>
                  ) : (
                    series.seasons.map((season) => {
                      const validEpisodes = (season.episodes || []).filter(
                        (ep) => ep.downloads?.[quality]
                      );
                      return (
                        <div key={season.seasonNumber} className="mb-14 text-center">
                          <h3 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-red-400 to-red-600 mb-8 drop-shadow-lg tracking-wide">
                            Season {season.seasonNumber}
                          </h3>

                          {validEpisodes.length === 0 ? (
                            <p className="text-gray-400 italic">No episodes</p>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
                              {validEpisodes.map((ep) => {
                                const link = ep.downloads[quality];
                                return (
                                  <a
                                    key={ep.episodeNumber}
                                    href={link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`relative group rounded-2xl overflow-hidden shadow-lg transform transition duration-500 hover:scale-105 ${
                                      ep.thumbnail
                                        ? ''
                                        : 'bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] p-6'
                                    }`}
                                  >
                                    {ep.thumbnail && (
                                      <img
                                        src={ep.thumbnail}
                                        alt={`Episode ${ep.episodeNumber}`}
                                        className="w-full h-40 object-cover rounded-2xl brightness-90 group-hover:brightness-75 transition"
                                      />
                                    )}
                                    <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-red-500 group-hover:shadow-[0_0_20px_rgba(255,0,0,0.7)] transition-all duration-500"></div>
                                    <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                                      Ep {ep.episodeNumber}
                                    </span>
                                    <div className="absolute inset-0 flex items-center justify-center text-5xl text-red-500 opacity-0 group-hover:opacity-100 transition duration-500">
                                      ▶
                                    </div>
                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white opacity-0 group-hover:opacity-100 transition duration-500">
                                      <p className="text-sm font-semibold">
                                        Episode {ep.episodeNumber}
                                      </p>
                                      <p className="text-xs text-gray-300">{ep.title || ''}</p>
                                    </div>
                                  </a>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )
          )}
        </div>
      </main>

      <SocialIcons />
      <Footer />
    </>
  );
}
