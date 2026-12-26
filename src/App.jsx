import { useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { Clock, Disc3, Heart, Home, Menu, Search, Youtube, X } from 'lucide-react';
import BottomPlayer from './components/BottomPlayer';
import QueueDrawer from './components/QueueDrawer';
import Sidebar from './components/Sidebar';
import YouTubePlayerDock from './components/YouTubePlayerDock';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { PlayerProvider } from './context/PlayerContext';
import { SpotifyProvider } from './context/SpotifyContext';
import AuthPage from './pages/AuthPage';
import HistoryPage from './pages/HistoryPage';
import HomePage from './pages/HomePage';
import LikedSongsPage from './pages/LikedSongsPage';
import PlaylistDetailPage from './pages/PlaylistDetailPage';
import SearchPage from './pages/SearchPage';
import SongsPage from './pages/SongsPage';
import SpotifyPage from './pages/SpotifyPage';

function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#090A0F] text-slate-100">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-72 border-r border-white/10 bg-[#0C0E16]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#090A0F]/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-base font-extrabold tracking-tight text-white">PulseWave</span>
          <div className="flex items-center gap-1">
            <NavLink to="/" end className="rounded-lg p-1.5 text-slate-300 hover:text-white" aria-label="Home">
              <Home className="h-4 w-4" />
            </NavLink>
            <NavLink to="/search" className="rounded-lg p-1.5 text-slate-300 hover:text-white" aria-label="Search">
              <Search className="h-4 w-4" />
            </NavLink>
            <NavLink to="/songs" className="rounded-lg p-1.5 text-slate-300 hover:text-white" aria-label="Tamil YouTube Songs">
              <Youtube className="h-4 w-4" />
            </NavLink>
            <NavLink to="/spotify" className="rounded-lg p-1.5 text-[#1DB954] hover:text-white" aria-label="Spotify">
              <Disc3 className="h-4 w-4" />
            </NavLink>
            <NavLink to="/likes" className="rounded-lg p-1.5 text-slate-300 hover:text-white" aria-label="Liked Songs">
              <Heart className="h-4 w-4" />
            </NavLink>
            <NavLink to="/history" className="rounded-lg p-1.5 text-slate-300 hover:text-white" aria-label="History">
              <Clock className="h-4 w-4" />
            </NavLink>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 pb-40 sm:px-6 md:pb-32">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/songs" element={<SongsPage />} />
            <Route path="/spotify" element={<SpotifyPage />} />
            <Route path="/likes" element={<LikedSongsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/playlists/:id" element={<PlaylistDetailPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
          </Routes>
        </main>
      </div>

      <YouTubePlayerDock />
      <QueueDrawer />
      <BottomPlayer onRequireAuth={() => navigate('/login')} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LibraryProvider>
          <PlayerProvider>
            <SpotifyProvider>
              <AppShell />
            </SpotifyProvider>
          </PlayerProvider>
        </LibraryProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
