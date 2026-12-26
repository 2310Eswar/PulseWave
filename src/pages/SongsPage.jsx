import { useEffect, useState } from 'react';
import { Play, Search as SearchIcon, Youtube, X } from 'lucide-react';
import { songsApi } from '../api/client';
import SongResultRow, { mapSongToPlayerTrack } from '../components/SongResultRow';
import { usePlayer } from '../context/PlayerContext';

const QUICK_TAMIL_QUERIES = [
  'tamil songs',
  'anirudh tamil hits',
  'ar rahman tamil songs',
  'ilaiyaraaja tamil songs',
  'tamil lofi',
  'தமிழ் பாடல்கள்',
];

export default function SongsPage() {
  const { playTrack } = usePlayer();
  const [query, setQuery] = useState('tamil songs');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await songsApi.search(query.trim() || 'tamil songs');
        if (!cancelled) {
          setSongs(data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load YouTube Tamil songs.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handlePlayAll = () => {
    if (songs.length === 0) return;
    const queueList = songs.map(mapSongToPlayerTrack);
    playTrack(queueList[0], queueList);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-rose-950/60 via-[#121728] to-[#0E1019] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-emerald-400 text-slate-950 shadow-lg">
            <Youtube className="h-8 w-8" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-rose-300">
              YouTube Tamil Catalog
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              Tamil Songs Search &amp; Player
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Search Tamil hits on YouTube and watch/listen in the persistent visible IFrame player.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={songs.length === 0}
          onClick={handlePlayAll}
          className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 sm:self-auto"
        >
          <Play className="h-4 w-4" fill="currentColor" />
          <span>Play All ({songs.length})</span>
        </button>
      </header>

      <div className="space-y-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Tamil songs on YouTube (e.g. tamil songs, Anirudh, தமிழ் பாடல்கள்)..."
            aria-label="Search Tamil YouTube songs"
            className="w-full rounded-2xl border border-white/10 bg-[#12141E] py-3 pl-10 pr-10 text-sm text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear song search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {QUICK_TAMIL_QUERIES.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                query.trim().toLowerCase() === tag.toLowerCase()
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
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

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-16 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : songs.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-[#12141E] p-10 text-center text-sm text-slate-400">
          No Tamil songs found for &ldquo;{query.trim() || 'tamil songs'}&rdquo;.
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
          {songs.map((song, idx) => (
            <SongResultRow key={song.videoId || song.id} song={song} index={idx} songsList={songs} />
          ))}
        </div>
      )}
    </div>
  );
}
