import { ExternalLink, Music2, Pause, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { formatDuration, formatSourceName } from '../utils/format';
import TrackActionsMenu from './TrackActionsMenu';

export default function TrackRow({
  track,
  index,
  trackList,
  subtitleExtra = null,
  onRequireAuth,
  onRemove = null,
}) {
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;
  const isCurrentPlaying = isCurrent && isPlaying;

  const handlePlay = () => {
    if (isCurrent) {
      togglePlayPause();
    } else {
      playTrack(track, trackList);
    }
  };

  return (
    <div
      onClick={handlePlay}
      className={`group grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors sm:grid-cols-[28px_1fr_140px_90px_auto] ${
        isCurrent ? 'bg-emerald-500/10 text-emerald-300' : 'hover:bg-white/5'
      }`}
    >
      <div className="flex w-7 items-center justify-center text-xs tabular-nums text-slate-400">
        <span className={isCurrent ? 'hidden' : 'group-hover:hidden'}>{index + 1}</span>
        <span className={isCurrent ? 'flex' : 'hidden group-hover:flex'}>
          {isCurrentPlaying ? (
            <Pause className="h-4 w-4 text-emerald-400" fill="currentColor" />
          ) : (
            <Play className="h-4 w-4 text-white" fill="currentColor" />
          )}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#1D2132]">
          {track.coverUrl ? (
            <img src={track.coverUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-500">
              <Music2 className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className={`truncate text-sm font-semibold ${isCurrent ? 'text-emerald-300' : 'text-white'}`}>
            {track.title}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="truncate text-slate-300">{track.artist}</span>
            {subtitleExtra && <span>• {subtitleExtra}</span>}
          </div>
        </div>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
            track.source === 'audius'
              ? 'bg-fuchsia-500/15 text-fuchsia-300'
              : 'bg-amber-500/15 text-amber-300'
          }`}
        >
          {formatSourceName(track.source)}
        </span>
        <a
          href={track.sourcePageUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title={track.license || 'Track attribution page'}
          className="text-slate-400 hover:text-emerald-300"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="hidden text-right text-xs tabular-nums text-slate-400 sm:block">
        {formatDuration(track.durationSec)}
      </div>

      <TrackActionsMenu
        track={track}
        onRequireAuth={onRequireAuth}
        extraRemoveHandler={onRemove}
      />
    </div>
  );
}
