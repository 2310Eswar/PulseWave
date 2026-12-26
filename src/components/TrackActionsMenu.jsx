import { useState } from 'react';
import { Check, ExternalLink, Heart, ListPlus, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';

export default function TrackActionsMenu({ track, onRequireAuth, extraRemoveHandler = null }) {
  const { isAuthenticated } = useAuth();
  const { playlists, likedIds, toggleLike, addTrackToPlaylist } = useLibrary();
  const { addToQueue } = usePlayer();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(null);

  const isLiked = likedIds.has(track.id);

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    await toggleLike(track);
  };

  const handleAddToPlaylist = async (e, playlistId) => {
    e.stopPropagation();
    await addTrackToPlaylist(playlistId, track.id);
    setAddedFeedback(playlistId);
    setTimeout(() => {
      setAddedFeedback(null);
      setMenuOpen(false);
    }, 700);
  };

  return (
    <div className="relative flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={handleLike}
        aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
        className={`rounded-full p-2 transition-colors ${
          isLiked
            ? 'text-emerald-400 hover:bg-emerald-500/10'
            : 'text-slate-400 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Heart className="h-4 w-4" fill={isLiked ? 'currentColor' : 'none'} />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          addToQueue(track);
        }}
        title="Add to queue"
        aria-label={`Add ${track.title} to queue`}
        className="rounded-full p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
      >
        <ListPlus className="h-4 w-4" />
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isAuthenticated) {
              onRequireAuth?.();
              return;
            }
            setMenuOpen((prev) => !prev);
          }}
          title="Add to playlist"
          aria-label={`Add ${track.title} to playlist`}
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Plus className="h-4 w-4" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 z-40 mt-1 w-52 rounded-xl border border-white/10 bg-[#181B28] p-1.5 shadow-2xl">
            <div className="px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Add to Playlist
            </div>
            {playlists.length === 0 ? (
              <div className="px-2.5 py-2 text-xs text-slate-400">
                Create a playlist in the sidebar first.
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto">
                {playlists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={(e) => handleAddToPlaylist(e, pl.id)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-slate-200 transition-colors hover:bg-white/10"
                  >
                    <span className="truncate">{pl.name}</span>
                    {addedFeedback === pl.id && <Check className="h-4 w-4 shrink-0 text-emerald-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {extraRemoveHandler && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            extraRemoveHandler(track);
          }}
          className="rounded-lg px-2 py-1 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
        >
          Remove
        </button>
      )}

      {track.sourcePageUrl && (
        <a
          href={track.sourcePageUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open on ${track.source}`}
          aria-label={`Open ${track.title} on ${track.source}`}
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-emerald-300"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}
