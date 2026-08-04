import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Upload, Sun, Moon, Menu, X, Play, LogOut, User as UserIcon } from 'lucide-react';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../common/Button';

const Navbar = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#0f0f0f] border-b border-neutral-200 dark:border-neutral-800 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-4 h-14">
      {/* Mobile Search Overlay */}
      {showMobileSearch ? (
        <div className="flex items-center gap-2 w-full">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 text-sm px-3 py-1.5 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-[#cc0000]"
              autoFocus
            />
            <Button type="submit" variant="secondary" size="sm" className="px-3 border-l-0">
              <Search size={16} />
            </Button>
          </form>
          <button
            onClick={() => setShowMobileSearch(false)}
            className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <>
          {/* Left: Hamburger & Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onToggleSidebar}
              className="p-2 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            <Link to="/" className="flex items-center gap-1.5 focus:outline-none">
              <div className="w-7 h-7 bg-[#cc0000] flex items-center justify-center text-white">
                <Play size={15} className="fill-white ml-0.5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Vuvo
              </span>
            </Link>
          </div>

          {/* Center: Search Bar (Desktop/Tablet) */}
          <form onSubmit={handleSearchSubmit} className="hidden sm:flex flex-1 max-w-lg items-center">
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 text-sm px-3.5 py-1.5 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
            />
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              className="px-4 border-l-0 border-neutral-300 dark:border-neutral-800"
            >
              <Search size={16} />
            </Button>
          </form>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Mobile Search Toggle */}
            <button
              onClick={() => setShowMobileSearch(true)}
              className="sm:hidden p-2 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              aria-label="Open search"
            >
              <Search size={20} />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* Upload Button */}
            <Link to="/upload">
              <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-1.5">
                <Upload size={16} />
                <span>Upload</span>
              </Button>
            </Link>

            {/* Auth Profile / Login */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2 pl-1">
                <Link to={`/channel/${user.username}`}>
                  <img
                    src={user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"}
                    alt={user.username}
                    className="w-8 h-8 rounded-full border border-neutral-300 dark:border-neutral-700 object-cover"
                  />
                </Link>
                <button
                  onClick={logout}
                  title="Log Out"
                  className="p-2 text-neutral-500 hover:text-red-600 transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="primary" size="sm" className="flex items-center gap-1">
                  <UserIcon size={16} />
                  <span>Sign In</span>
                </Button>
              </Link>
            )}
          </div>
        </>
      )}
    </header>
  );
};

export default Navbar;
