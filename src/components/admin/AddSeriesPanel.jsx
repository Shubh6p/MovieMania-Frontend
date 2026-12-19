import { useState } from 'react';
import { addSeries } from '../../services/api';
import { useAdminModal } from './AdminModal';

function createEmptySeason(seasonNumber) {
  return {
    seasonNumber,
    episodeCount: '',
    links480: '',
    links720: '',
    links1080: '',
  };
}

export default function AddSeriesPanel({ username, locked }) {
  const { showAlert } = useAdminModal();
  const [seriesId, setSeriesId] = useState('');
  const [seriesTitle, setSeriesTitle] = useState('');
  const [description, setDescription] = useState('');
  const [seriesPoster, setSeriesPoster] = useState('');
  const [seasonCount, setSeasonCount] = useState('');
  const [seasons, setSeasons] = useState([]);
  const [output, setOutput] = useState('');

  if (locked) {
    return <p style={{ color: 'red' }}>❌ You don’t have access to add series.</p>;
  }

  const handleSeasonCountChange = (val) => {
    setSeasonCount(val);
    const count = Math.max(0, parseInt(val, 10) || 0);
    setSeasons((prev) => {
      const next = [];
      for (let i = 0; i < count; i++) {
        next.push(prev[i] || createEmptySeason(i + 1));
      }
      return next;
    });
  };

  const updateSeasonField = (idx, field, value) => {
    setSeasons((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  };

  const buildPayload = () => {
    const builtSeasons = seasons.map((s) => {
      const links480 = s.links480
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const links720 = s.links720
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const links1080 = s.links1080
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const epCount =
        parseInt(s.episodeCount, 10) ||
        Math.max(links480.length, links720.length, links1080.length, 0);

      const episodes = [];
      for (let e = 0; e < epCount; e++) {
        episodes.push({
          episodeNumber: e + 1,
          title: `Episode ${e + 1}`,
          thumbnail: seriesPoster.trim(),
          downloads: {
            '480p': links480[e] || '',
            '720p': links720[e] || '',
            '1080p': links1080[e] || '',
          },
        });
      }
      return { seasonNumber: s.seasonNumber, episodes };
    });

    return {
      id: seriesId.trim(),
      title: seriesTitle.trim(),
      description: description.trim(),
      poster: seriesPoster.trim(),
      seasons: builtSeasons,
      addedBy: username || 'unknown',
    };
  };

  const handleGenerateJSON = () => {
    if (!seriesId.trim() || !seriesTitle.trim()) {
      showAlert('❌ Series ID and Title are required');
      return;
    }
    if (seasons.length < 1) {
      showAlert('❌ Enter valid number of seasons');
      return;
    }
    setOutput(JSON.stringify(buildPayload(), null, 2));
  };

  const handleSave = async () => {
    if (!seriesId.trim() || !seriesTitle.trim()) {
      showAlert('❌ Series ID and Title are required.');
      return;
    }
    try {
      const data = await addSeries(buildPayload());
      showAlert('✅ Series added successfully!');
      setOutput(JSON.stringify(data, null, 2));
    } catch (err) {
      showAlert(`❌ ${err.message}`);
    }
  };

  return (
    <>
      <h2 className="text-xl font-bold mb-4">Add Series</h2>

      <input
        id="seriesId"
        placeholder="Series ID (e.g. naruto)"
        value={seriesId}
        onChange={(e) => setSeriesId(e.target.value)}
      />
      <input
        id="seriesTitle"
        placeholder="Series Title"
        value={seriesTitle}
        onChange={(e) => setSeriesTitle(e.target.value)}
      />
      <textarea
        id="description"
        placeholder="Enter brief summary of the series..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <input
        id="seriesPoster"
        placeholder="Poster URL"
        value={seriesPoster}
        onChange={(e) => setSeriesPoster(e.target.value)}
      />
      <input
        id="seasonCount"
        type="number"
        placeholder="Number of Seasons"
        value={seasonCount}
        onChange={(e) => handleSeasonCountChange(e.target.value)}
      />

      <div id="seasonInputs" className="space-y-6 mt-4">
        {seasons.map((season, sIdx) => (
          <div key={season.seasonNumber} className="season-block p-2">
            <h3 className="text-lg font-semibold mb-2 text-white">
              Season {season.seasonNumber}
            </h3>
            <input
              id={`season${season.seasonNumber}-episodeCount`}
              type="number"
              placeholder="Number of episodes"
              value={season.episodeCount}
              onChange={(e) => updateSeasonField(sIdx, 'episodeCount', e.target.value)}
            />

            <label className="block font-medium mt-3">480p Links (one per line)</label>
            <textarea
              id={`season${season.seasonNumber}-480p`}
              className="h-28"
              value={season.links480}
              onChange={(e) => updateSeasonField(sIdx, 'links480', e.target.value)}
            />

            <label className="block font-medium mt-3">720p Links (one per line)</label>
            <textarea
              id={`season${season.seasonNumber}-720p`}
              className="h-28"
              value={season.links720}
              onChange={(e) => updateSeasonField(sIdx, 'links720', e.target.value)}
            />

            <label className="block font-medium mt-3">1080p Links (one per line)</label>
            <textarea
              id={`season${season.seasonNumber}-1080p`}
              className="h-28"
              value={season.links1080}
              onChange={(e) => updateSeasonField(sIdx, 'links1080', e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleGenerateJSON}>
          Generate JSON
        </button>
        <button type="button" onClick={handleSave}>
          Save to Server
        </button>
      </div>

      <pre id="output">{output}</pre>
    </>
  );
}
