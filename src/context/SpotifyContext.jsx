import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { spotifyApi } from '../api/client';
import { usePlayer } from './PlayerContext';

const SpotifyContext = createContext(null);

export function SpotifyProvider({ children }) {
  const { stopNonSpotify, registerSpotifyPause, setActiveEngine } = usePlayer();

  const playerRef = useRef(null);
  const [status, setStatus] = useState({
    configured: false,
    connected: false,
    displayName: null,
    product: null,
  });
  const [statusLoading, setStatusLoading] = useState(true);
  const [deviceId, setDeviceId] = useState(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState('');

  const [currentTrack, setCurrentTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [volume, setVolumeState] = useState(0.75);

  const refreshStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const data = await spotifyApi.status();
      setStatus(data);
    } catch {
      setStatus({ configured: false, connected: false, displayName: null, product: null });
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const pauseSpotify = useCallback(async () => {
    if (playerRef.current) {
      try {
        await playerRef.current.pause();
      } catch {
        // Ignore if not actively playing
      }
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    registerSpotifyPause(pauseSpotify);
    return () => registerSpotifyPause(null);
  }, [registerSpotifyPause, pauseSpotify]);

  // Initialize Spotify Web Playback SDK when user is connected
  useEffect(() => {
    if (!status.connected) {
      if (playerRef.current) {
        playerRef.current.disconnect();
        playerRef.current = null;
      }
      setDeviceId(null);
      setSdkReady(false);
      setCurrentTrack(null);
      setIsPlaying(false);
      return;
    }

    let cancelled = false;

    const initPlayer = () => {
      if (cancelled || playerRef.current || !window.Spotify?.Player) return;

      const player = new window.Spotify.Player({
        name: 'PulseWave Spotify Player',
        getOAuthToken: async (cb) => {
          try {
            const tokenData = await spotifyApi.token();
            cb(tokenData.accessToken);
          } catch (err) {
            setSdkError(err.message || 'Failed to refresh Spotify access token.');
          }
        },
        volume,
      });

      player.addListener('ready', ({ device_id }) => {
        if (!cancelled) {
          setDeviceId(device_id);
          setSdkReady(true);
          setSdkError('');
        }
      });

      player.addListener('not_ready', () => {
        if (!cancelled) {
          setSdkReady(false);
        }
      });

      player.addListener('initialization_error', ({ message }) => {
        if (!cancelled) setSdkError(`Spotify SDK initialization error: ${message}`);
      });

      player.addListener('authentication_error', ({ message }) => {
        if (!cancelled) setSdkError(`Spotify authentication error: ${message}`);
      });

      player.addListener('account_error', ({ message }) => {
        if (!cancelled) {
          setSdkError(`Spotify Premium is required for Web Playback SDK (${message}).`);
        }
      });

      player.addListener('playback_error', ({ message }) => {
        if (!cancelled) setSdkError(`Spotify playback error: ${message}`);
      });

      player.addListener('player_state_changed', (state) => {
        if (cancelled || !state) return;
        const track = state.track_window?.current_track;
        if (track) {
          setCurrentTrack({
            id: track.id,
            uri: track.uri,
            name: track.name,
            artist: (track.artists || []).map((a) => a.name).join(', '),
            album: track.album?.name || null,
            coverUrl: track.album?.images?.[0]?.url || null,
            durationMs: state.duration || track.duration_ms || 0,
            externalUrl: track.id ? `https://open.spotify.com/track/${track.id}` : 'https://open.spotify.com',
          });
        }
        setIsPlaying(!state.paused);
        setPositionMs(state.position || 0);
        setDurationMs(state.duration || 0);
      });

      player.connect();
      playerRef.current = player;
    };

    if (window.Spotify?.Player) {
      initPlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initPlayer;
      if (!document.getElementById('spotify-web-playback-sdk')) {
        const script = document.createElement('script');
        script.id = 'spotify-web-playback-sdk';
        script.src = 'https://sdk.scdn.co/spotify-player.js';
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (playerRef.current) {
        playerRef.current.disconnect();
        playerRef.current = null;
      }
    };
  }, [status.connected]);

  // Smoothly update progress bar while Spotify track is playing
  useEffect(() => {
    if (!isPlaying || !playerRef.current) return;
    const interval = setInterval(async () => {
      try {
        const state = await playerRef.current?.getCurrentState();
        if (state) {
          setPositionMs(state.position || 0);
          setDurationMs(state.duration || 0);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const playTrack = useCallback(
    async (track, trackList = null) => {
      if (!track?.uri) return;
      if (!deviceId) {
        setSdkError('Spotify Web Playback device is not ready yet. Ensure Spotify Premium is active.');
        return;
      }
      setSdkError('');
      stopNonSpotify();
      setActiveEngine('spotify');

      const list = Array.isArray(trackList) && trackList.length > 0 ? trackList : [track];
      const startIndex = Math.max(0, list.findIndex((t) => t.uri === track.uri));
      const urisFromSelected = list.slice(startIndex).map((t) => t.uri);
      setQueue(list);

      try {
        await spotifyApi.play(deviceId, urisFromSelected);
        setCurrentTrack(track);
        setDurationMs(track.durationMs || 0);
        setPositionMs(0);
        setIsPlaying(true);
      } catch (err) {
        setSdkError(err.message || 'Could not start Spotify playback.');
        setIsPlaying(false);
      }
    },
    [deviceId, stopNonSpotify, setActiveEngine]
  );

  const togglePlayPause = useCallback(async () => {
    if (!playerRef.current) return;
    if (!isPlaying) {
      stopNonSpotify();
      setActiveEngine('spotify');
    }
    try {
      await playerRef.current.togglePlay();
    } catch (err) {
      setSdkError(err.message || 'Failed to toggle Spotify playback.');
    }
  }, [isPlaying, stopNonSpotify, setActiveEngine]);

  const nextTrack = useCallback(async () => {
    if (!playerRef.current) return;
    try {
      await playerRef.current.nextTrack();
    } catch (err) {
      setSdkError(err.message || 'No next track available.');
    }
  }, []);

  const previousTrack = useCallback(async () => {
    if (!playerRef.current) return;
    try {
      await playerRef.current.previousTrack();
    } catch (err) {
      setSdkError(err.message || 'No previous track available.');
    }
  }, []);

  const seek = useCallback(async (ms) => {
    if (!playerRef.current || !Number.isFinite(ms)) return;
    try {
      await playerRef.current.seek(Math.max(0, Math.floor(ms)));
      setPositionMs(Math.max(0, Math.floor(ms)));
    } catch {
      // Ignore seek errors
    }
  }, []);

  const setVolume = useCallback(async (nextVol) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolumeState(clamped);
    if (playerRef.current) {
      try {
        await playerRef.current.setVolume(clamped);
      } catch {
        // Ignore volume errors
      }
    }
  }, []);

  const disconnect = useCallback(async () => {
    await pauseSpotify();
    await spotifyApi.logout();
    setStatus((prev) => ({ ...prev, connected: false, displayName: null, product: null }));
    setCurrentTrack(null);
    setQueue([]);
    setActiveEngine('player');
  }, [pauseSpotify, setActiveEngine]);

  return (
    <SpotifyContext.Provider
      value={{
        status,
        statusLoading,
        deviceId,
        sdkReady,
        sdkError,
        currentTrack,
        queue,
        isPlaying,
        positionMs,
        durationMs,
        volume,
        refreshStatus,
        playTrack,
        togglePlayPause,
        nextTrack,
        previousTrack,
        seek,
        setVolume,
        disconnect,
      }}
    >
      {children}
    </SpotifyContext.Provider>
  );
}

export function useSpotify() {
  const ctx = useContext(SpotifyContext);
  if (!ctx) throw new Error('useSpotify must be used inside SpotifyProvider');
  return ctx;
}
