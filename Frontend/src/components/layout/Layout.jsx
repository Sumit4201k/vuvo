import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 640) {
      setMobileSidebarOpen(!mobileSidebarOpen);
    } else {
      setSidebarOpen(!sidebarOpen);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f0f0f] text-neutral-900 dark:text-[#f1f1f1] flex flex-col">
      <Navbar onToggleSidebar={handleToggleSidebar} />

      <div className="flex flex-1">
        <Sidebar
          isOpen={sidebarOpen}
          isMobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main
          className={`flex-1 transition-all duration-200 p-4 sm:p-6 ${
            sidebarOpen ? 'sm:ml-56' : 'sm:ml-16'
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
