import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Play, Radio, RefreshCw, Youtube } from 'lucide-react';
import { tracksApi, songsApi } from '../api/client';
import SongResultRow from '../components/SongResultRow';
import TrackCard from '../components/TrackCard';
import { usePlayer } from '../context/PlayerContext';

const SOURCE_FILTERS = [
  { id: 'all', label: 'All Sources' },
  { id: 'audius', label: 'Audius' },
  { id: 'jamendo', label: 'Jamendo' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { playTrack } = usePlayer();
  const [source, setSource] = useState('all');
  const [tracks, setTracks] = useState([]);
  const [youtubeSongs, setYoutubeSongs] = useState([]);
  const [ytLoading, setYtLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setYtLoading(true);
    songsApi
      .search('tamil songs', 8)
      .then((data) => {
        if (!cancelled) setYoutubeSongs(data || []);
      })
      .catch(() => {
        if (!cancelled) setYoutubeSongs([]);
      })
      .finally(() => {
        if (!cancelled) setYtLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadTrending = async (selectedSource) => {
    setLoading(true);
    setError('');
    try {
      const data = await tracksApi.trending(selectedSource, 16);
      setTracks(data || []);
    } catch (err) {
      setError(err.message || 'Could not load trending tracks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrending(source);
  }, [source]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-950/70 via-[#121728] to-[#0E1019] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Radio className="h-3.5 w-3.5" />
              <span>Tamil-Only Direct Streaming • Audius &amp; Jamendo</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Stream Tamil indie, Kollywood mixes &amp; lo-fi soundscapes.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Curated Tamil tracks streamed directly from Audius and Jamendo with full artist attribution,
              license details, and zero audio caching.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={tracks.length === 0}
              onClick={() => tracks.length > 0 && playTrack(tracks[0], tracks)}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 hover:bg-emerald-400 disabled:opacity-50"
            >
              <Play className="h-4 w-4" fill="currentColor" />
              <span>Play Trending</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Explore Search
            </button>
          </div>
        </div>
      </section>

      {/* YouTube Tamil Songs Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Youtube className="h-5 w-5 text-rose-400" />
            <h2 className="text-xl font-bold text-white">YouTube Tamil Songs</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/songs')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            Search all →
          </button>
        </div>

        {ytLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-xl bg-white/5" />
            ))}
          </div>
        ) : youtubeSongs.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#12141E] p-6 text-sm text-slate-400">
            No YouTube Tamil results loaded. Check that YOUTUBE_API_KEY is configured on the backend.
          </div>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
            {youtubeSongs.map((song, idx) => (
              <SongResultRow key={song.videoId || song.id} song={song} index={idx} songsList={youtubeSongs} />
            ))}
          </div>
        )}
      </section>

      {/* Trending Header & Source Filters */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flame className="h-5 w-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">Trending Tamil Songs</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SOURCE_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSource(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  source === item.id
                    ? 'bg-white text-slate-950'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => loadTrending(source)}
              aria-label="Refresh trending tracks"
              className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-white/5 bg-[#12141E] p-3.5">
                <div className="mb-3.5 aspect-square w-full rounded-xl bg-white/10" />
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="mt-2 h-3 w-1/2 rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#12141E] p-8 text-center text-sm text-slate-400">
            No trending tracks available for this source right now. Check your backend API keys or try another source.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {tracks.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                trackList={tracks}
                onRequireAuth={() => navigate('/login')}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
