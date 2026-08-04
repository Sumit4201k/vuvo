import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Flame, Users, Folder, X, Play } from 'lucide-react';

const Sidebar = ({ isOpen, isMobileOpen, onCloseMobile }) => {
  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/trending', label: 'Trending', icon: Flame },
    { to: '/subscriptions', label: 'Subscriptions', icon: Users },
    { to: '/library', label: 'Library', icon: Folder },
  ];

  const renderNavLinks = (isCollapsed = false) => (
    <div className="flex flex-col gap-1 w-full">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-4 px-3 py-2.5 text-sm font-medium transition-colors border-l-2 ${
                isActive
                  ? 'bg-neutral-200 dark:bg-neutral-800/80 text-[#cc0000] border-[#cc0000]'
                  : 'text-neutral-700 dark:text-neutral-300 border-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white'
              } ${isCollapsed ? 'justify-center px-0' : ''}`
            }
            title={isCollapsed ? item.label : undefined}
          >
            <Icon size={19} className="flex-shrink-0" />
            {!isCollapsed && <span>{item.label}</span>}
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden sm:flex flex-col fixed left-0 top-14 bottom-0 z-30 bg-white dark:bg-[#0f0f0f] border-r border-neutral-200 dark:border-neutral-800 transition-all duration-200 ${
          isOpen ? 'w-56' : 'w-16'
        }`}
      >
        <div className="py-3 px-2 flex-1">
          {renderNavLinks(!isOpen)}
        </div>
      </aside>

      {/* Mobile Off-Canvas Drawer Overlay */}
      {isMobileOpen && (
        <div className="sm:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 transition-opacity"
          />

          {/* Drawer Content */}
          <div className="relative w-64 bg-white dark:bg-[#0f0f0f] border-r border-neutral-200 dark:border-neutral-800 h-full flex flex-col z-10 p-4">
            <div className="flex items-center justify-between pb-4 mb-2 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-[#cc0000] flex items-center justify-center text-white">
                  <Play size={14} className="fill-white ml-0.5" />
                </div>
                <span className="font-bold text-lg text-neutral-900 dark:text-white">Vuvo</span>
              </div>
              <button
                onClick={onCloseMobile}
                className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {renderNavLinks(false)}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
