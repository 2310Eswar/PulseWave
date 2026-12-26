import { useCallback, useEffect, useRef, useState } from 'react';
import { createContext, useContext } from 'react';
import { useLibrary } from './LibraryContext';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const ytIframeRef = useRef(null);
  const { recordPlay } = useLibrary();

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off'); // 'off' | 'all' | 'one'
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [playbackError, setPlaybackError] = useState(null);

  const currentTrack = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;
  const isYouTube = currentTrack?.source === 'youtube' && Boolean(currentTrack?.videoId);
  const lastRecordedKeyRef = useRef(null);
  const spotifyPauseRef = useRef(null);
  const [activeEngine, setActiveEngine] = useState('player'); // 'player' | 'spotify'

  const registerSpotifyPause = useCallback((fn) => {
    spotifyPauseRef.current = fn;
  }, []);

  const stopNonSpotify = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (ytIframeRef.current?.contentWindow) {
      ytIframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
        '*'
      );
    }
    setIsPlaying(false);
    setQueue([]);
    setCurrentIndex(-1);
    setActiveEngine('spotify');
  }, []);

  const sendYouTubeCommand = useCallback((func, args = []) => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args,
      }),
      '*'
    );
  }, []);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;

    if (repeat === 'one') {
      if (isYouTube) {
        sendYouTubeCommand('seekTo', [0, true]);
        sendYouTubeCommand('playVideo');
      } else if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
      return;
    }

    if (shuffle && queue.length > 1) {
      let nextIdx = currentIndex;
      while (nextIdx === currentIndex) {
        nextIdx = Math.floor(Math.random() * queue.length);
      }
      setCurrentIndex(nextIdx);
      setIsPlaying(true);
      return;
    }

    if (currentIndex + 1 < queue.length) {
      setCurrentIndex(currentIndex + 1);
      setIsPlaying(true);
    } else if (repeat === 'all') {
      setCurrentIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [queue.length, repeat, shuffle, currentIndex, isYouTube, sendYouTubeCommand]);

  // Listen for YouTube IFrame postMessage events (state changes, time, duration)
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event?.origin?.includes('youtube')) return;
      let data = event.data;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || data.event !== 'infoDelivery' || !data.info) return;

      if (typeof data.info.currentTime === 'number') {
        setCurrentTime(data.info.currentTime);
      }
      if (typeof data.info.duration === 'number' && data.info.duration > 0) {
        setDuration(data.info.duration);
      }
      if (data.info.playerState === 0) {
        playNext();
      } else if (data.info.playerState === 1) {
        setIsPlaying(true);
      } else if (data.info.playerState === 2) {
        setIsPlaying(false);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [playNext]);

  // Sync volume to HTML audio or YouTube IFrame
  useEffect(() => {
    const effectiveVol = isMuted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = effectiveVol;
    }
    if (isYouTube) {
      sendYouTubeCommand('setVolume', [Math.round(effectiveVol * 100)]);
    }
  }, [volume, isMuted, isYouTube, sendYouTubeCommand]);

  // Manage track changes & play/pause across YouTube IFrame and HTML Audio
  useEffect(() => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    setPlaybackError(null);

    if (isYouTube) {
      if (audio) {
        audio.pause();
      }
      if (isPlaying) {
        sendYouTubeCommand('playVideo');
      } else {
        sendYouTubeCommand('pauseVideo');
      }
      return;
    }

    if (!audio) return;
    setCurrentTime(0);
    setDuration(currentTrack.durationSec || 0);

    if (audio.src !== currentTrack.streamUrl) {
      audio.src = currentTrack.streamUrl;
      audio.currentTime = 0;
      audio.load();
    }

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
          setPlaybackError('Unable to stream this track right now.');
        });
      }
      const playKey = `${currentTrack.id}-${currentIndex}`;
      if (lastRecordedKeyRef.current !== playKey) {
        lastRecordedKeyRef.current = playKey;
        recordPlay(currentTrack);
      }
    }
  }, [currentTrack, currentIndex, isPlaying, isYouTube, recordPlay, sendYouTubeCommand]);

  const playPrevious = useCallback(() => {
    if (queue.length === 0) return;
    const elapsed = isYouTube ? currentTime : audioRef.current?.currentTime || 0;
    if (elapsed > 3) {
      if (isYouTube) {
        sendYouTubeCommand('seekTo', [0, true]);
      } else if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
      return;
    }
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsPlaying(true);
    } else if (repeat === 'all') {
      setCurrentIndex(queue.length - 1);
      setIsPlaying(true);
    } else {
      if (isYouTube) {
        sendYouTubeCommand('seekTo', [0, true]);
      } else if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
    }
  }, [queue.length, currentIndex, repeat, isYouTube, currentTime, sendYouTubeCommand]);

  const playTrack = useCallback((track, trackList = null) => {
    if (!track) return;
    spotifyPauseRef.current?.();
    setActiveEngine('player');
    lastRecordedKeyRef.current = null;
    setCurrentTime(0);
    setDuration(track.durationSec || 0);
    if (Array.isArray(trackList) && trackList.length > 0) {
      const idx = trackList.findIndex((item) => item.id === track.id);
      setQueue(trackList);
      setCurrentIndex(idx >= 0 ? idx : 0);
    } else {
      setQueue([track]);
      setCurrentIndex(0);
    }
    setIsPlaying(true);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return;
    if (isYouTube) {
      if (isPlaying) {
        sendYouTubeCommand('pauseVideo');
        setIsPlaying(false);
      } else {
        spotifyPauseRef.current?.();
        setActiveEngine('player');
        sendYouTubeCommand('playVideo');
        setIsPlaying(true);
      }
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      spotifyPauseRef.current?.();
      setActiveEngine('player');
      setIsPlaying(true);
    }
  }, [currentTrack, isYouTube, isPlaying, sendYouTubeCommand]);

  const seek = useCallback(
    (seconds) => {
      if (!Number.isFinite(seconds)) return;
      if (isYouTube) {
        sendYouTubeCommand('seekTo', [seconds, true]);
        setCurrentTime(seconds);
        return;
      }
      const audio = audioRef.current;
      if (!audio) return;
      audio.currentTime = seconds;
      setCurrentTime(seconds);
    },
    [isYouTube, sendYouTubeCommand]
  );

  const setVolume = useCallback((nextVolume) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const addToQueue = useCallback((track) => {
    if (!track) return;
    setQueue((prev) => {
      if (prev.length === 0) {
        setCurrentIndex(0);
        setIsPlaying(true);
        return [track];
      }
      return [...prev, track];
    });
  }, []);

  const removeFromQueue = useCallback(
    (indexToRemove) => {
      setQueue((prev) => {
        if (indexToRemove < 0 || indexToRemove >= prev.length) return prev;
        const nextQueue = prev.filter((_, idx) => idx !== indexToRemove);
        if (nextQueue.length === 0) {
          setCurrentIndex(-1);
          setIsPlaying(false);
        } else if (indexToRemove < currentIndex) {
          setCurrentIndex((i) => Math.max(0, i - 1));
        } else if (indexToRemove === currentIndex) {
          const nextIdx = Math.min(indexToRemove, nextQueue.length - 1);
          setCurrentIndex(nextIdx);
        }
        return nextQueue;
      });
    },
    [currentIndex]
  );

  const clearQueue = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
    }
    setQueue([]);
    setCurrentIndex(-1);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const playQueueIndex = useCallback(
    (index) => {
      if (index < 0 || index >= queue.length) return;
      lastRecordedKeyRef.current = null;
      setCurrentTime(0);
      setCurrentIndex(index);
      setIsPlaying(true);
    },
    [queue.length]
  );

  const registerYouTubeIframe = useCallback(
    (iframeNode) => {
      ytIframeRef.current = iframeNode;
    },
    []
  );

  const onYouTubeIframeLoad = useCallback(() => {
    const win = ytIframeRef.current?.contentWindow;
    if (win) {
      win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
      const effectiveVol = isMuted ? 0 : volume;
      sendYouTubeCommand('setVolume', [Math.round(effectiveVol * 100)]);
    }
  }, [isMuted, volume, sendYouTubeCommand]);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
        currentTrack,
        isYouTube,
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
        playTrack,
        togglePlayPause,
        playNext,
        playPrevious,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        cycleRepeat,
        addToQueue,
        removeFromQueue,
        clearQueue,
        playQueueIndex,
        registerYouTubeIframe,
        onYouTubeIframeLoad,
        activeEngine,
        setActiveEngine,
        stopNonSpotify,
        registerSpotifyPause,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => {
          if (!isYouTube) setCurrentTime(e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => {
          if (!isYouTube && Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => {
          if (!isYouTube) playNext();
        }}
        onError={() => {
          if (!isYouTube) {
            setIsPlaying(false);
            setPlaybackError('Audio stream could not be loaded.');
          }
        }}
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
