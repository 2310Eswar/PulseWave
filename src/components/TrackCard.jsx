import { ExternalLink, Music2, Pause, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { formatDuration, formatSourceName } from '../utils/format';
import TrackActionsMenu from './TrackActionsMenu';

export default function TrackCard({ track, trackList, onRequireAuth }) {
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;
  const isCurrentPlaying = isCurrent && isPlaying;

  const handlePlayClick = () => {
    if (isCurrent) {
      togglePlayPause();
    } else {
      playTrack(track, trackList);
    }
  };

  return (
    <article
      className={`group flex flex-col rounded-2xl border p-3.5 transition-all duration-200 ${
        isCurrent
          ? 'border-emerald-500/40 bg-[#171C2A] shadow-lg shadow-emerald-950/30'
          : 'border-white/5 bg-[#12141E] hover:border-white/15 hover:bg-[#171A27]'
      }`}
    >
      <div className="relative mb-3.5 aspect-square w-full overflow-hidden rounded-xl bg-[#1D2132]">
        {track.coverUrl ? (
          <img
            src={track.coverUrl}
            alt={`${track.title} cover art`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-500/20 via-cyan-500/10 to-slate-900">
            <Music2 className="h-12 w-12 text-slate-500" />
          </div>
        )}

        <span
          className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-md ${
            track.source === 'audius'
              ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/30'
              : 'bg-amber-500/25 text-amber-200 border border-amber-400/30'
          }`}
        >
          {formatSourceName(track.source)}
        </span>

        <button
          type="button"
          onClick={handlePlayClick}
          aria-label={isCurrentPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className={`absolute bottom-2.5 right-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-xl transition-all duration-200 hover:scale-105 hover:bg-emerald-400 ${
            isCurrent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
          }`}
        >
          {isCurrentPlaying ? (
            <Pause className="h-5 w-5" fill="currentColor" />
          ) : (
            <Play className="h-5 w-5 translate-x-0.5" fill="currentColor" />
          )}
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-white" title={track.title}>
          {track.title}
        </h3>
        <p className="mt-0.5 truncate text-xs font-medium text-slate-300" title={track.artist}>
          {track.artist}
        </p>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
          <span className="truncate">{track.genre || track.album || 'Independent'}</span>
          <span className="shrink-0 tabular-nums">{formatDuration(track.durationSec)}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5">
        <a
          href={track.sourcePageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition-colors hover:text-emerald-300"
          title={track.license || 'Track source page'}
        >
          <span>{formatSourceName(track.source)} Page</span>
          <ExternalLink className="h-3 w-3" />
        </a>
        <TrackActionsMenu track={track} onRequireAuth={onRequireAuth} />
      </div>
    </article>
  );
}
