import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, LogIn, LogOut, Music2, Pause, Play, Radio, Search as SearchIcon, X } from 'lucide-react';
import { spotifyApi } from '../api/client';
import SpotifyLogo from '../components/SpotifyLogo';
import { useSpotify } from '../context/SpotifyContext';
import { formatDuration } from '../utils/format';

const QUICK_SPOTIFY_QUERIES = [
  'tamil hits',
  'anirudh',
  'ar rahman tamil',
  'ilaiyaraaja',
  'yuvan shankar raja',
];

export default function SpotifyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    status,
    statusLoading,
    sdkReady,
    sdkError,
    currentTrack,
    isPlaying,
    refreshStatus,
    playTrack,
    togglePlayPause,
    disconnect,
  } = useSpotify();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const oauthError = searchParams.get('error');
    const connectedParam = searchParams.get('connected');
    if (oauthError) {
      setError(oauthError);
      setSearchParams({}, { replace: true });
    } else if (connectedParam) {
      refreshStatus();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, refreshStatus]);

  useEffect(() => {
    if (!status.connected) {
      setResults([]);
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      setError('');
      try {
        const tracks = await spotifyApi.search(trimmed);
        if (!cancelled) {
          setResults(tracks || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Spotify search failed.');
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, status.connected]);

  const handleLogin = () => {
    window.location.assign(spotifyApi.loginUrl());
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 rounded-3xl border border-[#1DB954]/25 bg-gradient-to-br from-[#1DB954]/20 via-[#121822] to-[#0E1019] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1DB954]/30 bg-[#1DB954]/10 px-3 py-1">
            <SpotifyLogo className="h-4" />
            <span className="text-[11px] font-medium text-[#1DB954]">Personal Tier • Web Playback SDK</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">Spotify Catalog &amp; Player</h1>
          <p className="max-w-xl text-xs leading-relaxed text-slate-300">
            Connect your Spotify Premium account to search tracks in India (`market=IN`, up to 10 results per query)
            and stream directly via the Spotify Web Playback SDK.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {statusLoading ? (
            <div className="h-10 w-36 animate-pulse rounded-full bg-white/10" />
          ) : status.connected ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/30 px-3.5 py-2 text-xs">
                <div className="font-semibold text-white">{status.displayName || 'Connected'}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Radio className={`h-3 w-3 ${sdkReady ? 'text-[#1DB954]' : 'text-amber-400'}`} />
                  <span>
                    {sdkReady ? 'Web Player Ready' : 'Connecting Player...'}
                    {status.product ? ` • ${status.product}` : ''}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={disconnect}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogin}
              disabled={!status.configured}
              className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-[#1DB954]/20 transition-all hover:scale-105 hover:bg-[#1ed760] disabled:opacity-40"
            >
              <LogIn className="h-4 w-4" />
              <span>Connect with Spotify</span>
            </button>
          )}
        </div>
      </header>

      {!statusLoading && !status.configured && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Set <code className="font-mono text-amber-100">SPOTIFY_CLIENT_ID</code> and{' '}
          <code className="font-mono text-amber-100">SPOTIFY_CLIENT_SECRET</code> in your backend environment to enable Spotify login.
        </div>
      )}

      {status.connected && status.product && status.product.toLowerCase() !== 'premium' && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          Your Spotify account tier is <strong>{status.product}</strong>. Spotify Web Playback SDK requires an active{' '}
          <strong>Spotify Premium</strong> subscription to stream full tracks in the browser.
        </div>
      )}

      {(error || sdkError) && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error || sdkError}
        </div>
      )}

      {!status.connected ? (
        <div className="rounded-2xl border border-white/10 bg-[#12141E] p-10 text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <SpotifyLogo className="h-7" />
          </div>
          <h2 className="text-lg font-bold text-white">Sign in with Spotify to search &amp; stream</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Access this app via <code className="text-slate-200">http://127.0.0.1:5173</code> so your Spotify OAuth session cookie is preserved.
          </p>
          <button
            type="button"
            onClick={handleLogin}
            disabled={!status.configured}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#1ed760] disabled:opacity-40"
          >
            <LogIn className="h-4 w-4" />
            <span>Log in with Spotify</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Spotify tracks (type=track, market=IN, limit=10)..."
              aria-label="Search Spotify tracks"
              className="w-full rounded-2xl border border-white/10 bg-[#12141E] py-3 pl-10 pr-10 text-sm text-white placeholder-slate-400 focus:border-[#1DB954] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear Spotify search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUICK_SPOTIFY_QUERIES.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(tag)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 transition-colors hover:border-[#1DB954]/50 hover:text-[#1DB954]"
              >
                {tag}
              </button>
            ))}
          </div>

          {searching ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-16 animate-pulse rounded-xl bg-white/5" />
              ))}
            </div>
          ) : !query.trim() ? (
            <div className="rounded-2xl border border-white/5 bg-[#12141E] p-10 text-center text-sm text-slate-400">
              Search above or pick a Tamil artist to play tracks with Spotify.
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-white/5 bg-[#12141E] p-10 text-center text-sm text-slate-400">
              No Spotify tracks found for &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <div className="rounded-2xl border border-white/5 bg-[#11131C] p-2">
              {results.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id;
                const isCurrentPlaying = isCurrent && isPlaying;
                return (
                  <div
                    key={track.id}
                    className={`grid grid-cols-[28px_1fr_auto] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors sm:grid-cols-[28px_1fr_180px_70px_auto] ${
                      isCurrent ? 'bg-[#1DB954]/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <span className="text-center text-xs tabular-nums text-slate-400">{idx + 1}</span>

                    <div className="flex min-w-0 items-center gap-3">
                      {/* Spotify Design Rule: 4px corner radius on small/medium cover art, unmodified, no overlays */}
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[4px] bg-[#1D2132]">
                        {track.coverUrl ? (
                          <img
                            src={track.coverUrl}
                            alt={`${track.name} album art`}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-500">
                            <Music2 className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className={`truncate text-sm font-semibold ${isCurrent ? 'text-[#1DB954]' : 'text-white'}`}>
                          {track.name}
                        </div>
                        <div className="truncate text-xs text-slate-300">{track.artist}</div>
                      </div>
                    </div>

                    <div className="hidden truncate text-xs text-slate-400 sm:block">
                      {track.album || 'Single'}
                    </div>

                    <div className="hidden text-right text-xs tabular-nums text-slate-400 sm:block">
                      {formatDuration(Math.floor((track.durationMs || 0) / 1000))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => (isCurrent ? togglePlayPause() : playTrack(track, results))}
                        aria-label={isCurrentPlaying ? `Pause ${track.name}` : `Play ${track.name}`}
                        className="rounded-full bg-[#1DB954] p-2 text-slate-950 transition-transform hover:scale-105 hover:bg-[#1ed760]"
                      >
                        {isCurrentPlaying ? (
                          <Pause className="h-4 w-4" fill="currentColor" />
                        ) : (
                          <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />
                        )}
                      </button>

                      <a
                        href={track.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${track.name} on Spotify`}
                        title="Listen on Spotify"
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-[#1DB954]/50 hover:text-[#1DB954]"
                      >
                        <SpotifyLogo className="h-3.5" showWordmark={false} />
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
