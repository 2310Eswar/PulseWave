import {
  ExternalLink,
  Heart,
  ListMusic,
  Music2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { useSpotify } from '../context/SpotifyContext';
import { formatDuration, formatSourceName } from '../utils/format';
import SpotifyLogo from './SpotifyLogo';

export default function BottomPlayer({ onRequireAuth }) {
  const { isAuthenticated } = useAuth();
  const { likedIds, toggleLike } = useLibrary();
  const player = usePlayer();
  const spotify = useSpotify();

  const isSpotifyActive = player.activeEngine === 'spotify' && Boolean(spotify.currentTrack);

  if (isSpotifyActive) {
    const track = spotify.currentTrack;
    const currentSec = Math.floor((spotify.positionMs || 0) / 1000);
    const totalSec = Math.floor((spotify.durationMs || track.durationMs || 0) / 1000);
    const progressPct = totalSec > 0 ? Math.min(100, (currentSec / totalSec) * 100) : 0;
    const volumePct = (spotify.volume ?? 0.75) * 100;

    return (
      <footer
        aria-label="Audio Player"
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#1DB954]/25 bg-[#0D0F18]/95 px-3 py-2.5 backdrop-blur-xl sm:px-5"
      >
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-2 md:grid-cols-[1fr_1.4fr_1fr] md:gap-4">
          <div className="flex min-w-0 items-center justify-between gap-3 md:justify-start">
            <div className="flex min-w-0 items-center gap-3">
              {/* Spotify Design Rule: 4px/8px rounded cover art without overlays */}
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[4px] bg-[#1C2030] shadow-md">
                {track.coverUrl ? (
                  <img src={track.coverUrl} alt={`${track.name} album art`} className="h-full w-full object-contain" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <Music2 className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-white">{track.name}</span>
                  <SpotifyLogo className="h-4" />
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="truncate text-slate-300">{track.artist}</span>
                  {track.externalUrl && (
                    <a
                      href={track.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-[#1DB954] hover:underline"
                    >
                      <span>Open in Spotify</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                {spotify.sdkError && <p className="text-[11px] text-rose-400">{spotify.sdkError}</p>}
              </div>
            </div>

            <div className="flex items-center gap-1 md:hidden">
              <button
                type="button"
                onClick={spotify.togglePlayPause}
                aria-label={spotify.isPlaying ? 'Pause' : 'Play'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1DB954] text-slate-950"
              >
                {spotify.isPlaying ? (
                  <Pause className="h-4 w-4" fill="currentColor" />
                ) : (
                  <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <div className="hidden items-center gap-4 md:flex">
              <button
                type="button"
                onClick={spotify.previousTrack}
                aria-label="Previous track"
                className="rounded-full p-1.5 text-slate-200 transition-colors hover:text-white"
              >
                <SkipBack className="h-4 w-4" fill="currentColor" />
              </button>

              <button
                type="button"
                onClick={spotify.togglePlayPause}
                aria-label={spotify.isPlaying ? 'Pause' : 'Play'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1DB954] text-slate-950 shadow-md transition-transform hover:scale-105"
              >
                {spotify.isPlaying ? (
                  <Pause className="h-4 w-4" fill="currentColor" />
                ) : (
                  <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />
                )}
              </button>

              <button
                type="button"
                onClick={spotify.nextTrack}
                aria-label="Next track"
                className="rounded-full p-1.5 text-slate-200 transition-colors hover:text-white"
              >
                <SkipForward className="h-4 w-4" fill="currentColor" />
              </button>
            </div>

            <div className="flex w-full max-w-xl items-center gap-2.5">
              <span className="w-9 text-right text-[11px] tabular-nums text-slate-400">
                {formatDuration(currentSec)}
              </span>
              <input
                type="range"
                aria-label="Seek track position"
                min={0}
                max={totalSec || 100}
                step={1}
                value={Math.min(currentSec, totalSec || 100)}
                onChange={(e) => spotify.seek(Number(e.target.value) * 1000)}
                style={{
                  background: `linear-gradient(to right, #1DB954 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                }}
                className="player-range h-1 w-full rounded-full"
              />
              <span className="w-9 text-[11px] tabular-nums text-slate-400">
                {formatDuration(totalSec)}
              </span>
            </div>
          </div>

          <div className="hidden items-center justify-end gap-3 md:flex">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => spotify.setVolume(spotify.volume === 0 ? 0.75 : 0)}
                aria-label={spotify.volume === 0 ? 'Unmute' : 'Mute'}
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:text-white"
              >
                {spotify.volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.02}
                value={spotify.volume}
                onChange={(e) => spotify.setVolume(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #1DB954 ${volumePct}%, rgba(255,255,255,0.16) ${volumePct}%)`,
                }}
                className="player-range h-1 w-24 rounded-full"
              />
            </div>
          </div>
        </div>
      </footer>
    );
  }

  const {
    queue,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    isQueueOpen,
    playbackError,
    setIsQueueOpen,
    togglePlayPause,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
  } = player;

  const isYouTube = currentTrack?.source === 'youtube';
  const isLiked = currentTrack && !isYouTube ? likedIds.has(currentTrack.id) : false;
  const effectiveDuration = duration > 0 ? duration : currentTrack?.durationSec || 0;
  const progressPct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const volumePct = (isMuted ? 0 : volume) * 100;

  return (
    <footer
      aria-label="Audio Player"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0D0F18]/95 px-3 py-2.5 backdrop-blur-xl sm:px-5"
    >
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-2 md:grid-cols-[1fr_1.4fr_1fr] md:gap-4">
        {/* Track Info & Attribution */}
        <div className="flex min-w-0 items-center justify-between gap-3 md:justify-start">
          {currentTrack ? (
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#1C2030] shadow-md">
                {currentTrack.coverUrl ? (
                  <img src={currentTrack.coverUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <Music2 className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-white">{currentTrack.title}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      currentTrack.source === 'audius'
                        ? 'bg-fuchsia-500/20 text-fuchsia-300'
                        : isYouTube
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {formatSourceName(currentTrack.source)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="truncate text-slate-300">{currentTrack.artist}</span>
                  {currentTrack.sourcePageUrl && (
                    <a
                      href={currentTrack.sourcePageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={currentTrack.license || 'Track source page'}
                      className="inline-flex shrink-0 items-center gap-1 text-emerald-400 hover:text-emerald-300"
                    >
                      <span>{isYouTube ? 'YouTube' : 'Track page'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                {playbackError && <p className="text-[11px] text-rose-400">{playbackError}</p>}
              </div>
              {!isYouTube && (
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      onRequireAuth?.();
                      return;
                    }
                    toggleLike(currentTrack);
                  }}
                  aria-label={isLiked ? 'Unlike current track' : 'Like current track'}
                  className={`ml-1 shrink-0 rounded-full p-1.5 transition-colors ${
                    isLiked ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className="h-4 w-4" fill={isLiked ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5">
                <Music2 className="h-5 w-5 text-slate-500" />
              </div>
              <span>Pick any track to start streaming</span>
            </div>
          )}

          {/* Compact Mobile Controls */}
          <div className="flex items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={togglePlayPause}
              disabled={!currentTrack}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-950 disabled:opacity-40"
            >
              {isPlaying ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />}
            </button>
            <button
              type="button"
              onClick={() => setIsQueueOpen((prev) => !prev)}
              aria-label="Toggle queue"
              className={`rounded-full p-2 ${isQueueOpen ? 'text-emerald-400' : 'text-slate-300'}`}
            >
              <ListMusic className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Center Playback Controls & Seek Bar */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="hidden items-center gap-4 md:flex">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
              className={`rounded-full p-1.5 transition-colors ${
                shuffle ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shuffle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={playPrevious}
              disabled={!currentTrack}
              aria-label="Previous track"
              className="rounded-full p-1.5 text-slate-200 transition-colors hover:text-white disabled:opacity-40"
            >
              <SkipBack className="h-4 w-4" fill="currentColor" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              disabled={!currentTrack}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-950 shadow-md transition-transform hover:scale-105 disabled:opacity-40"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" fill="currentColor" />
              ) : (
                <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              disabled={!currentTrack}
              aria-label="Next track"
              className="rounded-full p-1.5 text-slate-200 transition-colors hover:text-white disabled:opacity-40"
            >
              <SkipForward className="h-4 w-4" fill="currentColor" />
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeat}`}
              className={`rounded-full p-1.5 transition-colors ${
                repeat !== 'off' ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              {repeat === 'one' ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex w-full max-w-xl items-center gap-2.5">
            <span className="w-9 text-right text-[11px] tabular-nums text-slate-400">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              aria-label="Seek track position"
              min={0}
              max={effectiveDuration || 100}
              step={1}
              value={Math.min(currentTime, effectiveDuration || 100)}
              disabled={!currentTrack}
              onChange={(e) => seek(Number(e.target.value))}
              style={{
                background: `linear-gradient(to right, #10b981 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
              }}
              className="player-range h-1 w-full rounded-full disabled:opacity-40"
            />
            <span className="w-9 text-[11px] tabular-nums text-slate-400">
              {formatDuration(effectiveDuration)}
            </span>
          </div>
        </div>

        {/* Right Volume & Queue Controls */}
        <div className="hidden items-center justify-end gap-3 md:flex">
          <button
            type="button"
            onClick={() => setIsQueueOpen((prev) => !prev)}
            aria-label="Toggle playback queue"
            aria-expanded={isQueueOpen}
            className={`relative rounded-lg p-2 transition-colors ${
              isQueueOpen ? 'bg-emerald-500/15 text-emerald-400' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ListMusic className="h-4 w-4" />
            {queue.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-slate-950">
                {queue.length}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
              className="rounded-lg p-1.5 text-slate-300 transition-colors hover:text-white"
            >
              {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input
              type="range"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.02}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              style={{
                background: `linear-gradient(to right, #34d399 ${volumePct}%, rgba(255,255,255,0.16) ${volumePct}%)`,
              }}
              className="player-range h-1 w-24 rounded-full"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
