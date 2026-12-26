import { ListPlus, Music2, Pause, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export function mapSongToPlayerTrack(song) {
  const videoId = song.videoId || song.id;
  return {
    id: `yt-${videoId}`,
    videoId,
    title: song.title,
    artist: song.channelTitle || song.artist || 'YouTube',
    coverUrl: song.thumbnailUrl || song.coverUrl || null,
    source: 'youtube',
    sourcePageUrl: song.sourcePageUrl || `https://www.youtube.com/watch?v=${videoId}`,
    durationSec: 0,
  };
}

export default function SongResultRow({ song, index, songsList }) {
  const { currentTrack, isPlaying, playTrack, togglePlayPause, addToQueue } = usePlayer();
  const mappedTrack = mapSongToPlayerTrack(song);
  const mappedList = songsList.map(mapSongToPlayerTrack);

  const isCurrent = currentTrack?.videoId && currentTrack.videoId === mappedTrack.videoId;
  const isCurrentPlaying = isCurrent && isPlaying;

  const handlePlay = () => {
    if (isCurrent) {
      togglePlayPause();
    } else {
      playTrack(mappedTrack, mappedList);
    }
  };

  return (
    <div
      onClick={handlePlay}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlay();
        }
      }}
      className={`group grid cursor-pointer grid-cols-[28px_1fr_auto] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors sm:grid-cols-[28px_1fr_140px_auto] ${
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
        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-[#1D2132]">
          {mappedTrack.coverUrl ? (
            <img
              src={mappedTrack.coverUrl}
              alt={`${mappedTrack.title} thumbnail`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-500/20 to-emerald-500/10 text-rose-300">
              <Music2 className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className={`truncate text-sm font-semibold ${isCurrent ? 'text-emerald-300' : 'text-white'}`}>
            {mappedTrack.title}
          </div>
          <div className="truncate text-xs text-slate-300">{mappedTrack.artist}</div>
        </div>
      </div>

      <div className="hidden items-center sm:flex">
        <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
          YouTube
        </span>
      </div>

      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={handlePlay}
          aria-label={isCurrentPlaying ? `Pause ${mappedTrack.title}` : `Play ${mappedTrack.title}`}
          className="rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-emerald-300"
        >
          {isCurrentPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => addToQueue(mappedTrack)}
          aria-label={`Add ${mappedTrack.title} to queue`}
          title="Add to queue"
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ListPlus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
