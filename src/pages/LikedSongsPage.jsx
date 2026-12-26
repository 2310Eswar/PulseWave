import { Link } from 'react-router-dom';
import { Heart, Play } from 'lucide-react';
import TrackRow from '../components/TrackRow';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';

export default function LikedSongsPage() {
  const { isAuthenticated } = useAuth();
  const { likedTracks, loading } = useLibrary();
  const { playTrack } = usePlayer();

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#12141E] p-10 text-center">
        <h1 className="text-xl font-bold text-white">Sign in to view Liked Songs</h1>
        <p className="mt-2 text-sm text-slate-400">Save your favorite Audius and Jamendo tracks in one place.</p>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-950/70 via-[#131A26] to-[#0E1019] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg">
            <Heart className="h-10 w-10" fill="currentColor" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Collection
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">Liked Songs</h1>
            <p className="mt-1 text-xs text-slate-400">
              {likedTracks.length} track{likedTracks.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={likedTracks.length === 0}
          onClick={() => likedTracks.length > 0 && playTrack(likedTracks[0], likedTracks)}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
        >
          <Play className="h-4 w-4" fill="currentColor" />
          <span>Play All</span>
        </button>
      </header>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
      ) : likedTracks.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-[#12141E] p-10 text-center text-sm text-slate-400">
          You haven&apos;t liked any tracks yet. Tap the heart icon on any song to save it here.
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
          {likedTracks.map((track, idx) => (
            <TrackRow key={track.id} track={track} index={idx} trackList={likedTracks} />
          ))}
        </div>
      )}
    </div>
  );
}
