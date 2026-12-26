import { Music2, Trash2, X } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { formatDuration, formatSourceName } from '../utils/format';

export default function QueueDrawer() {
  const {
    queue,
    currentIndex,
    isYouTube,
    isQueueOpen,
    setIsQueueOpen,
    playQueueIndex,
    removeFromQueue,
    clearQueue,
  } = usePlayer();

  if (!isQueueOpen) return null;

  return (
    <aside
      aria-label="Playback Queue"
      className={`fixed bottom-24 z-40 flex max-h-[65vh] w-[min(92vw,360px)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#131622]/95 shadow-2xl backdrop-blur-xl ${
        isYouTube ? 'left-4 lg:left-72' : 'right-4'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-white">Play Queue</h3>
          <p className="text-xs text-slate-400">{queue.length} track{queue.length === 1 ? '' : 's'}</p>
        </div>
        <div className="flex items-center gap-2">
          {queue.length > 0 && (
            <button
              type="button"
              onClick={clearQueue}
              className="rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsQueueOpen(false)}
            aria-label="Close queue"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {queue.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-slate-400">
            Your queue is empty. Play a song or add tracks to queue.
          </div>
        ) : (
          <ul className="space-y-1">
            {queue.map((track, idx) => {
              const active = idx === currentIndex;
              return (
                <li
                  key={`${track.id}-${idx}`}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                    active ? 'bg-emerald-500/15' : 'hover:bg-white/5'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => playQueueIndex(idx)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#1E2233]">
                      {track.coverUrl ? (
                        <img src={track.coverUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-500">
                          <Music2 className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={`truncate text-xs font-semibold ${active ? 'text-emerald-300' : 'text-white'}`}>
                        {track.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        {track.artist} • {formatSourceName(track.source)}
                      </div>
                    </div>
                    <span className="text-[11px] tabular-nums text-slate-400">
                      {formatDuration(track.durationSec)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromQueue(idx)}
                    aria-label={`Remove ${track.title} from queue`}
                    className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
