import React, { useState } from 'react';
import { Play, Search, Upload, User, LogOut, Menu, X } from 'lucide-react';

const Navbar = ({ onSearch, onOpenUpload, onOpenAuth, currentUser, onLogout, toggleSidebar }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <header className="glass-panel sticky top-0 z-40 px-6 py-3.5 flex items-center justify-between gap-4 border-b border-white/10">
      {/* Left Section: Brand Logo & Hamburger */}
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
        >
          <Menu size={22} />
        </button>
        
        <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => onSearch('')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:scale-105 transition-transform">
            <Play size={20} className="fill-white text-white ml-0.5" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight gradient-text">Vuvo</span>
        </div>
      </div>

      {/* Middle Section: Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl relative">
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Search videos, creators, or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/80 text-gray-100 placeholder-gray-500 text-sm rounded-full pl-11 pr-10 py-2.5 border border-white/10 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
          />
          <Search size={18} className="absolute left-4 text-gray-400 pointer-events-none" />
          {searchQuery && (
            <button 
              type="button" 
              onClick={() => { setSearchQuery(''); onSearch(''); }}
              className="absolute right-3 p-1 text-gray-400 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      {/* Right Section: Action Buttons */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenUpload}
          className="gradient-btn px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2"
        >
          <Upload size={18} />
          <span className="hidden sm:inline">Upload Video</span>
        </button>

        {currentUser ? (
          <div className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <img
              src={currentUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"}
              alt={currentUser.username}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-purple-500/50"
            />
            <span className="text-sm font-medium text-gray-200 hidden md:inline">{currentUser.username}</span>
            <button
              onClick={onLogout}
              title="Logout"
              className="p-1 text-gray-400 hover:text-red-400 transition-colors ml-1"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/10 flex items-center gap-2 transition-all"
          >
            <User size={18} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
