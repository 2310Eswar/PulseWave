import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BottomPlayer from '../components/BottomPlayer';
import QueueDrawer from '../components/QueueDrawer';
import TrackCard from '../components/TrackCard';
import YouTubePlayerDock from '../components/YouTubePlayerDock';
import { AuthProvider } from '../context/AuthContext';
import { LibraryProvider } from '../context/LibraryContext';
import { PlayerProvider } from '../context/PlayerContext';
import { SpotifyProvider } from '../context/SpotifyContext';
import SongsPage from '../pages/SongsPage';
import SpotifyPage from '../pages/SpotifyPage';
import { formatDuration, formatSourceName } from '../utils/format';

const SAMPLE_TRACKS = [
  {
    id: 1,
    source: 'audius',
    sourceTrackId: 'a1',
    title: 'Neon Horizon',
    artist: 'Synth Echo',
    album: null,
    genre: 'Electronic',
    durationSec: 185,
    streamUrl: 'https://api.audius.co/v1/tracks/a1/stream',
    coverUrl: 'https://img.example.com/1.jpg',
    license: 'Audius Streaming',
    sourcePageUrl: 'https://audius.co/synthecho/neon-horizon',
    liked: false,
  },
  {
    id: 2,
    source: 'jamendo',
    sourceTrackId: 'j1',
    title: 'Acoustic Rain',
    artist: 'Willow Strings',
    album: 'Morning Mist',
    genre: 'Acoustic',
    durationSec: 210,
    streamUrl: 'https://mp3d.jamendo.com/j1.mp3',
    coverUrl: 'https://img.example.com/2.jpg',
    license: 'https://creativecommons.org/licenses/by/3.0/',
    sourcePageUrl: 'https://www.jamendo.com/track/j1',
    liked: false,
  },
];

const SAMPLE_YOUTUBE_SONGS = [
  {
    id: 'ytVid10',
    videoId: 'ytVid10',
    title: 'காதல் தேசம் & Hits',
    channelTitle: 'Tamil Music Official',
    thumbnailUrl: 'https://i.ytimg.com/vi/ytVid10/hqdefault.jpg',
    source: 'youtube',
    sourcePageUrl: 'https://www.youtube.com/watch?v=ytVid10',
  },
  {
    id: 'ytVid11',
    videoId: 'ytVid11',
    title: 'Hukum - Jailer',
    channelTitle: 'Sun Music',
    thumbnailUrl: 'https://i.ytimg.com/vi/ytVid11/hqdefault.jpg',
    source: 'youtube',
    sourcePageUrl: 'https://www.youtube.com/watch?v=ytVid11',
  },
];

const SAMPLE_SPOTIFY_TRACKS = [
  {
    id: 'sp1',
    uri: 'spotify:track:sp1',
    name: 'Munbe Vaa',
    artist: 'A.R. Rahman, Shreya Ghoshal',
    album: 'Sillunu Oru Kaadhal',
    durationMs: 345000,
    coverUrl: 'https://i.scdn.co/image/munbe.jpg',
    externalUrl: 'https://open.spotify.com/track/sp1',
  },
];

function renderWithProviders(ui) {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LibraryProvider>
          <PlayerProvider>
            <SpotifyProvider>{ui}</SpotifyProvider>
          </PlayerProvider>
        </LibraryProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  delete window.Spotify;
  delete window.onSpotifyWebPlaybackSDKReady;
});

describe('format helpers', () => {
  it('formats durations and source names cleanly', () => {
    expect(formatDuration(185)).toBe('3:05');
    expect(formatDuration(0)).toBe('0:00');
    expect(formatSourceName('audius')).toBe('Audius');
    expect(formatSourceName('jamendo')).toBe('Jamendo');
    expect(formatSourceName('youtube')).toBe('YouTube');
  });
});

describe('TrackCard & BottomPlayer', () => {
  it('renders artist credit, source, and external track link and controls queue playback', () => {
    renderWithProviders(
      <>
        <TrackCard track={SAMPLE_TRACKS[0]} trackList={SAMPLE_TRACKS} />
        <QueueDrawer />
        <BottomPlayer />
      </>
    );

    expect(screen.getByText('Neon Horizon')).toBeInTheDocument();
    expect(screen.getByText('Synth Echo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /audius page/i })).toHaveAttribute(
      'href',
      'https://audius.co/synthecho/neon-horizon'
    );

    fireEvent.click(screen.getByRole('button', { name: /play neon horizon/i }));
    expect(screen.getByLabelText('Audio Player')).toHaveTextContent('Neon Horizon');
    expect(screen.getByRole('link', { name: /track page/i })).toHaveAttribute(
      'href',
      'https://audius.co/synthecho/neon-horizon'
    );

    fireEvent.click(screen.getByRole('button', { name: /next track/i }));
    expect(screen.getByLabelText('Audio Player')).toHaveTextContent('Acoustic Rain');

    const shuffleBtn = screen.getByRole('button', { name: /toggle shuffle/i });
    fireEvent.click(shuffleBtn);
    expect(shuffleBtn).toHaveAttribute('aria-pressed', 'true');

    const repeatBtn = screen.getByRole('button', { name: /repeat mode: off/i });
    fireEvent.click(repeatBtn);
    expect(screen.getByRole('button', { name: /repeat mode: all/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /toggle playback queue/i }));
    expect(screen.getByLabelText('Playback Queue')).toBeInTheDocument();
  });
});

describe('SongsPage YouTube Search & Visible IFrame Player', () => {
  it('searches YouTube Tamil songs and loads clicked videoId in visible IFrame player', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const target = String(url);
      if (target.includes('/api/spotify/status')) {
        return Promise.resolve(
          new Response(JSON.stringify({ configured: true, connected: false }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
      if (target.includes('/api/songs/search')) {
        const matchHukum = target.includes('hukum');
        const body = matchHukum ? [SAMPLE_YOUTUBE_SONGS[1]] : SAMPLE_YOUTUBE_SONGS;
        return Promise.resolve(
          new Response(JSON.stringify(body), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
      return Promise.resolve(new Response('[]', { status: 200 }));
    });

    renderWithProviders(
      <>
        <SongsPage />
        <YouTubePlayerDock />
        <BottomPlayer />
      </>
    );

    await waitFor(() => {
      expect(screen.getByText('காதல் தேசம் & Hits')).toBeInTheDocument();
      expect(screen.getByText('Hukum - Jailer')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /play காதல் தேசம் & hits/i }));

    const player = screen.getByLabelText('Audio Player');
    expect(player).toHaveTextContent('காதல் தேசம் & Hits');

    const ytRegion = screen.getByLabelText('YouTube Video Player');
    expect(ytRegion).toBeVisible();
    const iframe = screen.getByTitle('காதல் தேசம் & Hits');
    expect(iframe).toBeVisible();
    expect(iframe.getAttribute('src')).toContain('https://www.youtube.com/embed/ytVid10');

    fireEvent.click(screen.getByRole('button', { name: /next track/i }));
    expect(screen.getByTitle('Hukum - Jailer').getAttribute('src')).toContain(
      'https://www.youtube.com/embed/ytVid11'
    );

    fireEvent.change(screen.getByLabelText('Search Tamil YouTube songs'), { target: { value: 'hukum' } });
    await waitFor(() => {
      expect(screen.getAllByText('Hukum - Jailer').length).toBeGreaterThan(0);
      expect(screen.queryByText('காதல் தேசம் & Hits')).not.toBeInTheDocument();
    });
  });
});

describe('SpotifyPage, Web Playback SDK & Mutual Exclusion with YouTube', () => {
  it('searches Spotify tracks, plays via SDK using only access token, and stops YouTube when Spotify starts', async () => {
    const sdkMocks = {
      pause: vi.fn().mockResolvedValue(undefined),
      togglePlay: vi.fn().mockResolvedValue(undefined),
      nextTrack: vi.fn().mockResolvedValue(undefined),
      previousTrack: vi.fn().mockResolvedValue(undefined),
      seek: vi.fn().mockResolvedValue(undefined),
      setVolume: vi.fn().mockResolvedValue(undefined),
      disconnect: vi.fn(),
    };
    const listeners = {};
    let capturedToken = null;

    window.Spotify = {
      Player: vi.fn().mockImplementation((opts) => {
        opts.getOAuthToken((tok) => {
          capturedToken = tok;
        });
        return {
          addListener: (event, cb) => {
            listeners[event] = cb;
          },
          connect: () => {
            listeners.ready?.({ device_id: 'dev-123' });
          },
          ...sdkMocks,
        };
      }),
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const target = String(url);
      if (target.includes('/api/spotify/status')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ configured: true, connected: true, displayName: 'Eswar', product: 'premium' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/spotify/token')) {
        return Promise.resolve(
          new Response(JSON.stringify({ accessToken: 'sp-access-only', expiresInSec: 3600 }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
      if (target.includes('/api/spotify/search')) {
        return Promise.resolve(
          new Response(JSON.stringify(SAMPLE_SPOTIFY_TRACKS), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
      if (target.includes('/api/spotify/play')) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      if (target.includes('/api/songs/search')) {
        return Promise.resolve(
          new Response(JSON.stringify(SAMPLE_YOUTUBE_SONGS), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
      return Promise.resolve(new Response('[]', { status: 200 }));
    });

    renderWithProviders(
      <>
        <SongsPage />
        <SpotifyPage />
        <YouTubePlayerDock />
        <BottomPlayer />
      </>
    );

    await waitFor(() => {
      expect(screen.getByText('Web Player Ready • premium')).toBeInTheDocument();
      expect(capturedToken).toBe('sp-access-only');
    });

    // Start YouTube playback first
    await waitFor(() => expect(screen.getByText('Hukum - Jailer')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /play hukum - jailer/i }));
    expect(screen.getByLabelText('YouTube Video Player')).toBeVisible();

    // Search Spotify and start Spotify playback -> YouTube stops/closes
    fireEvent.change(screen.getByLabelText('Search Spotify tracks'), { target: { value: 'munbe' } });
    await waitFor(() => expect(screen.getByText('Munbe Vaa')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /play munbe vaa/i }));

    await waitFor(() => {
      expect(screen.getByLabelText('Audio Player')).toHaveTextContent('Munbe Vaa');
      expect(screen.queryByLabelText('YouTube Video Player')).not.toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: /open in spotify/i })).toHaveAttribute(
      'href',
      'https://open.spotify.com/track/sp1'
    );

    // Spotify playback controls (next, previous, seek, volume)
    fireEvent.click(screen.getByRole('button', { name: /next track/i }));
    expect(sdkMocks.nextTrack).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /previous track/i }));
    expect(sdkMocks.previousTrack).toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Seek track position'), { target: { value: '30' } });
    expect(sdkMocks.seek).toHaveBeenCalledWith(30000);

    fireEvent.change(screen.getByLabelText('Volume'), { target: { value: '0.6' } });
    expect(sdkMocks.setVolume).toHaveBeenCalledWith(0.6);

    // Starting YouTube again pauses Spotify
    fireEvent.click(screen.getByRole('button', { name: /play hukum - jailer/i }));
    expect(sdkMocks.pause).toHaveBeenCalled();
    expect(screen.getByLabelText('YouTube Video Player')).toBeVisible();
  });
});
