import { Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';

/**
 * Persistent, always-visible YouTube IFrame player dock.
 * Ensures the embedded video stays visible while playing per YouTube terms.
 */
export default function YouTubePlayerDock() {
  const { currentTrack, isYouTube, registerYouTubeIframe, onYouTubeIframeLoad } = usePlayer();
  const [expanded, setExpanded] = useState(false);

  if (!isYouTube || !currentTrack?.videoId) {
    return null;
  }

  const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(
    currentTrack.videoId
  )}?autoplay=1&rel=0&enablejsapi=1`;

  return (
    <section
      aria-label="YouTube Video Player"
      className={`fixed bottom-24 right-4 z-40 overflow-hidden rounded-2xl border border-white/15 bg-[#0D0F18] shadow-2xl transition-all duration-200 ${
        expanded ? 'w-[min(94vw,520px)]' : 'w-[min(85vw,320px)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">{currentTrack.title}</p>
          <p className="truncate text-[11px] text-slate-400">{currentTrack.artist}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {currentTrack.sourcePageUrl && (
            <a
              href={currentTrack.sourcePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open on YouTube"
              aria-label="Open on YouTube"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Compact video player' : 'Expand video player'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="aspect-video w-full bg-black">
        <iframe
          ref={registerYouTubeIframe}
          key={currentTrack.videoId}
          src={embedUrl}
          title={currentTrack.title}
          onLoad={onYouTubeIframeLoad}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </section>
  );
}
