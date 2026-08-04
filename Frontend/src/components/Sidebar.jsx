import React from 'react';
import { Home, Compass, ThumbsUp, History, Users, Bookmark, Settings, Flame } from 'lucide-react';

const Sidebar = ({ isOpen, activeCategory, onSelectCategory }) => {
  const menuItems = [
    { icon: Home, label: 'Home', value: 'All' },
    { icon: Flame, label: 'Trending', value: 'Gaming' },
    { icon: Compass, label: 'Explore', value: 'Coding' },
    { icon: Users, label: 'Subscriptions', value: 'Tech' },
    { icon: History, label: 'History', value: 'Music' },
    { icon: ThumbsUp, label: 'Liked Videos', value: 'AI' },
  ];

  return (
    <aside className={`fixed left-0 top-16 bottom-0 z-30 glass-panel border-r border-white/10 transition-all duration-300 ${isOpen ? 'w-60' : 'w-20'} hidden sm:flex flex-col py-4 px-3`}>
      <div className="flex flex-col gap-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeCategory === item.value;
          return (
            <button
              key={item.label}
              onClick={() => onSelectCategory(item.value)}
              className={`flex items-center gap-4 px-3.5 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive 
                  ? 'bg-gradient-to-r from-purple-600/30 to-pink-500/20 text-white border border-purple-500/30 shadow-lg shadow-purple-500/10' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-purple-400' : ''} />
              {isOpen && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-auto border-t border-white/10 pt-4 px-2">
        <div className={`flex items-center gap-3 text-xs text-gray-500 ${!isOpen && 'justify-center'}`}>
          <Settings size={18} className="text-gray-400 hover:text-white cursor-pointer" />
          {isOpen && <span>Vuvo v2.0 • Premium</span>}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
