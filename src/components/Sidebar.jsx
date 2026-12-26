import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Clock, Disc3, Heart, Home, ListMusic, LogIn, LogOut, Plus, Search, Youtube } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-lg shadow-emerald-500/25">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-950" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M4 14v-4M8 17V7M12 19V5M16 15V9M20 13v-2" strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <span className="text-lg font-extrabold tracking-tight text-white">PulseWave</span>
        <span className="block text-[10px] font-medium uppercase tracking-widest text-emerald-400">
          Tamil Audio
        </span>
      </div>
    </div>
  );
}

export default function Sidebar({ onCloseMobile }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { playlists, createPlaylist } = useLibrary();
  const navigate = useNavigate();

  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setError('');
    try {
      const created = await createPlaylist(newName.trim());
      setNewName('');
      setCreating(false);
      onCloseMobile?.();
      navigate(`/playlists/${created.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create playlist');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <div className="flex h-full flex-col justify-between bg-[#0C0E16] p-4">
      <div className="space-y-6 overflow-y-auto">
        <BrandMark />

        <nav className="space-y-1" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass} onClick={onCloseMobile}>
            <Home className="h-4 w-4" />
            <span>Home</span>
          </NavLink>
          <NavLink to="/search" className={navLinkClass} onClick={onCloseMobile}>
            <Search className="h-4 w-4" />
            <span>Search</span>
          </NavLink>
          <NavLink to="/songs" className={navLinkClass} onClick={onCloseMobile}>
            <Youtube className="h-4 w-4" />
            <span>Tamil YouTube</span>
          </NavLink>
          <NavLink to="/spotify" className={navLinkClass} onClick={onCloseMobile}>
            <Disc3 className="h-4 w-4 text-[#1DB954]" />
            <span>Spotify</span>
          </NavLink>
          <NavLink to="/likes" className={navLinkClass} onClick={onCloseMobile}>
            <Heart className="h-4 w-4" />
            <span>Liked Songs</span>
          </NavLink>
          <NavLink to="/history" className={navLinkClass} onClick={onCloseMobile}>
            <Clock className="h-4 w-4" />
            <span>Recently Played</span>
          </NavLink>
        </nav>

        <div className="border-t border-white/10 pt-4">
          <div className="mb-2 flex items-center justify-between px-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your Playlists
            </span>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setCreating((v) => !v)}
                aria-label="New playlist"
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>

          {creating && isAuthenticated && (
            <form onSubmit={handleCreatePlaylist} className="mb-3 space-y-2 rounded-xl bg-white/5 p-2.5">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Playlist name..."
                maxLength={150}
                autoFocus
                className="w-full rounded-lg border border-white/10 bg-[#090A0F] px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              {error && <p className="text-[11px] text-rose-400">{error}</p>}
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="rounded-lg px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {!isAuthenticated ? (
            <p className="px-2 text-xs text-slate-400">Sign in to build custom playlists.</p>
          ) : playlists.length === 0 ? (
            <p className="px-2 text-xs text-slate-400">No playlists yet. Click + to create one.</p>
          ) : (
            <ul className="space-y-1">
              {playlists.map((pl) => (
                <li key={pl.id}>
                  <NavLink to={`/playlists/${pl.id}`} className={navLinkClass} onClick={onCloseMobile}>
                    <ListMusic className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{pl.name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 pt-4">
        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">{user?.name}</div>
              <div className="truncate text-[11px] text-slate-400">{user?.email}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                onCloseMobile?.();
                navigate('/');
              }}
              title="Log out"
              aria-label="Log out"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            onClick={onCloseMobile}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In / Register</span>
          </NavLink>
        )}
      </div>
    </div>
  );
}
