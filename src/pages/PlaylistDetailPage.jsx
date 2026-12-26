import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, Edit3, ListMusic, Play, Trash2, X } from 'lucide-react';
import { playlistsApi } from '../api/client';
import TrackRow from '../components/TrackRow';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';

export default function PlaylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { playlists, renamePlaylist, deletePlaylist, removeTrackFromPlaylist } = useLibrary();
  const { playTrack } = usePlayer();

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');
    playlistsApi
      .getOne(id)
      .then((data) => {
        if (!cancelled) {
          setPlaylist(data);
          setEditName(data.name);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load playlist.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isAuthenticated, playlists]);

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#12141E] p-10 text-center">
        <h1 className="text-xl font-bold text-white">Sign in to view playlists</h1>
        <p className="mt-2 text-sm text-slate-400">Create and curate your personal playlists.</p>
        <Link
          to="/login"
          className="mt-5 inline-block rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="h-48 animate-pulse rounded-3xl bg-white/5" />;
  }

  if (error || !playlist) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
        {error || 'Playlist not found.'}
      </div>
    );
  }

  const tracks = playlist.tracks || [];

  const handleRename = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    const updated = await renamePlaylist(playlist.id, editName.trim());
    setPlaylist(updated);
    setEditing(false);
  };

  const handleDelete = async () => {
    await deletePlaylist(playlist.id);
    navigate('/');
  };

  const handleRemoveTrack = async (track) => {
    await removeTrackFromPlaylist(playlist.id, track.id);
    setPlaylist((prev) => ({
      ...prev,
      tracks: (prev.tracks || []).filter((t) => t.id !== track.id),
      trackCount: Math.max(0, (prev.tracks?.length || 1) - 1),
    }));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-950/60 via-[#131726] to-[#0E1019] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/30 to-indigo-500/30 text-emerald-300 shadow-lg">
            <ListMusic className="h-10 w-10" />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Playlist
            </span>
            {editing ? (
              <form onSubmit={handleRename} className="flex items-center gap-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={150}
                  autoFocus
                  className="rounded-xl border border-white/15 bg-[#090A0F] px-3 py-1.5 text-lg font-bold text-white focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Save playlist name"
                  className="rounded-lg bg-emerald-500 p-2 text-slate-950 hover:bg-emerald-400"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  aria-label="Cancel rename"
                  className="rounded-lg bg-white/10 p-2 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{playlist.name}</h1>
            )}
            <p className="text-xs text-slate-400">
              {tracks.length} track{tracks.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => tracks.length > 0 && playTrack(tracks[0], tracks)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
          >
            <Play className="h-4 w-4" fill="currentColor" />
            <span>Play All</span>
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Rename</span>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </header>

      {tracks.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-[#12141E] p-10 text-center text-sm text-slate-400">
          This playlist is empty. Use the <span className="text-white">+</span> button on any track to add songs here.
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
          {tracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              trackList={tracks}
              onRemove={handleRemoveTrack}
            />
          ))}
        </div>
      )}
    </div>
  );
}
