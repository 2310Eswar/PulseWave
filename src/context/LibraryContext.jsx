import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { historyApi, likesApi, playlistsApi } from '../api/client';
import { useAuth } from './AuthContext';

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [likedTracks, setLikedTracks] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshLibrary = useCallback(async () => {
    if (!isAuthenticated) {
      setPlaylists([]);
      setLikedTracks([]);
      setHistory([]);
      return;
    }
    setLoading(true);
    try {
      const [pls, likes, hist] = await Promise.all([
        playlistsApi.list(),
        likesApi.list(),
        historyApi.list(),
      ]);
      setPlaylists(pls || []);
      setLikedTracks(likes || []);
      setHistory(hist || []);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshLibrary().catch(() => {});
  }, [refreshLibrary]);

  const likedIds = useMemo(() => new Set(likedTracks.map((t) => t.id)), [likedTracks]);

  const toggleLike = useCallback(
    async (track) => {
      if (!isAuthenticated) return false;
      const currentlyLiked = likedIds.has(track.id);
      if (currentlyLiked) {
        await likesApi.unlike(track.id);
        setLikedTracks((prev) => prev.filter((item) => item.id !== track.id));
        return false;
      } else {
        const updated = await likesApi.like(track.id);
        setLikedTracks((prev) => [updated, ...prev.filter((item) => item.id !== track.id)]);
        return true;
      }
    },
    [isAuthenticated, likedIds]
  );

  const createPlaylist = useCallback(async (name) => {
    const created = await playlistsApi.create(name);
    setPlaylists((prev) => [created, ...prev]);
    return created;
  }, []);

  const renamePlaylist = useCallback(async (id, name) => {
    const updated = await playlistsApi.update(id, name);
    setPlaylists((prev) => prev.map((pl) => (pl.id === id ? updated : pl)));
    return updated;
  }, []);

  const deletePlaylist = useCallback(async (id) => {
    await playlistsApi.remove(id);
    setPlaylists((prev) => prev.filter((pl) => pl.id !== id));
  }, []);

  const addTrackToPlaylist = useCallback(async (playlistId, trackId) => {
    const updated = await playlistsApi.addTrack(playlistId, trackId);
    setPlaylists((prev) => prev.map((pl) => (pl.id === playlistId ? updated : pl)));
    return updated;
  }, []);

  const removeTrackFromPlaylist = useCallback(async (playlistId, trackId) => {
    await playlistsApi.removeTrack(playlistId, trackId);
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const filtered = (pl.tracks || []).filter((t) => t.id !== trackId);
        return { ...pl, tracks: filtered, trackCount: filtered.length };
      })
    );
  }, []);

  const recordPlay = useCallback(
    async (track) => {
      if (!isAuthenticated || !track?.id) return;
      try {
        const entry = await historyApi.record(track.id);
        setHistory((prev) => [entry, ...prev].slice(0, 50));
      } catch {
        // Non-blocking telemetry
      }
    },
    [isAuthenticated]
  );

  return (
    <LibraryContext.Provider
      value={{
        playlists,
        likedTracks,
        likedIds,
        history,
        loading,
        refreshLibrary,
        toggleLike,
        createPlaylist,
        renamePlaylist,
        deletePlaylist,
        addTrackToPlaylist,
        removeTrackFromPlaylist,
        recordPlay,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider');
  return ctx;
}
