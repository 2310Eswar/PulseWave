import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Sparkles, Youtube, X } from 'lucide-react';
import { songsApi, tracksApi } from '../api/client';
import SongResultRow from '../components/SongResultRow';
import TrackRow from '../components/TrackRow';

const QUICK_GENRES = ['tamil songs', 'anirudh tamil', 'ar rahman tamil', 'tamil lofi', 'kollywood', 'தமிழ்'];
const SOURCE_FILTERS = [
  { id: 'all', label: 'All Sources' },
  { id: 'audius', label: 'Audius' },
  { id: 'jamendo', label: 'Jamendo' },
];

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('tamil songs');
  const [source, setSource] = useState('all');
  const [youtubeSongs, setYoutubeSongs] = useState([]);
  const [youtubeLoading, setYoutubeLoading] = useState(true);
  const [onlineResults, setOnlineResults] = useState([]);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const trimmed = query.trim();

    const timer = setTimeout(async () => {
      setYoutubeLoading(true);
      setError('');
      if (trimmed) {
        setOnlineLoading(true);
      } else {
        setOnlineResults([]);
        setOnlineLoading(false);
      }

      try {
        const [ytData, onlineData] = await Promise.all([
          songsApi.search(trimmed || 'tamil songs'),
          trimmed ? tracksApi.search(trimmed, source, 20) : Promise.resolve([]),
        ]);
        if (!cancelled) {
          setYoutubeSongs(ytData || []);
          setOnlineResults(onlineData || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Search failed.');
        }
      } finally {
        if (!cancelled) {
          setYoutubeLoading(false);
          setOnlineLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, source]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Search Tamil Music</h1>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Tamil songs, artists, or channels (English or தமிழ்)..."
              aria-label="Search songs or artists"
              className="w-full rounded-2xl border border-white/10 bg-[#12141E] py-3 pl-10 pr-10 text-sm text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {SOURCE_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSource(item.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  source === item.id
                    ? 'bg-white text-slate-950'
                    : 'border border-white/10 bg-[#12141E] text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Try:
          </span>
          {QUICK_GENRES.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* YouTube Tamil Songs Results */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Youtube className="h-4 w-4 text-rose-400" />
          <h2 className="text-base font-bold text-white">
            YouTube Tamil Songs {!youtubeLoading && `(${youtubeSongs.length})`}
          </h2>
        </div>

        {youtubeLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-xl bg-white/5" />
            ))}
          </div>
        ) : youtubeSongs.length === 0 ? (
          <div className="rounded-2xl border border-white/5 bg-[#12141E] p-6 text-sm text-slate-400">
            No YouTube Tamil results found for &ldquo;{query.trim() || 'tamil songs'}&rdquo;.
          </div>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
            {youtubeSongs.map((song, idx) => (
              <SongResultRow key={song.videoId || song.id} song={song} index={idx} songsList={youtubeSongs} />
            ))}
          </div>
        )}
      </section>

      {/* Audius & Jamendo Results */}
      {query.trim() && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-white">Audius &amp; Jamendo Results</h2>
          {onlineLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-14 animate-pulse rounded-xl bg-white/5" />
              ))}
            </div>
          ) : onlineResults.length === 0 ? (
            <div className="rounded-2xl border border-white/5 bg-[#12141E] p-6 text-sm text-slate-400">
              No Audius or Jamendo tracks found for &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
              {onlineResults.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  trackList={onlineResults}
                  onRequireAuth={() => navigate('/login')}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
