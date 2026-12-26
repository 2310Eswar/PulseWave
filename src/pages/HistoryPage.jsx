import { Link } from 'react-router-dom';
import { Clock, Play } from 'lucide-react';
import TrackRow from '../components/TrackRow';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { formatRelativeTime } from '../utils/format';

export default function HistoryPage() {
  const { isAuthenticated } = useAuth();
  const { history, loading } = useLibrary();
  const { playTrack } = usePlayer();

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#12141E] p-10 text-center">
        <h1 className="text-xl font-bold text-white">Sign in to view Recently Played</h1>
        <p className="mt-2 text-sm text-slate-400">Your listening history across sessions appears here.</p>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const tracks = history.map((entry) => entry.track);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-950/60 via-[#131726] to-[#0E1019] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/30 to-emerald-500/30 text-cyan-300 shadow-lg">
            <Clock className="h-10 w-10" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
              Activity
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">Recently Played</h1>
            <p className="mt-1 text-xs text-slate-400">Last {history.length} plays</p>
          </div>
        </div>

        <button
          type="button"
          disabled={tracks.length === 0}
          onClick={() => tracks.length > 0 && playTrack(tracks[0], tracks)}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          <Play className="h-4 w-4" fill="currentColor" />
          <span>Replay Recent</span>
        </button>
      </header>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
      ) : history.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-[#12141E] p-10 text-center text-sm text-slate-400">
          No listening history yet. Play any track from Home or Search to record it here.
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
          {history.map((entry, idx) => (
            <TrackRow
              key={entry.id}
              track={entry.track}
              index={idx}
              trackList={tracks}
              subtitleExtra={formatRelativeTime(entry.playedAt)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
