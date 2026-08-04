import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { authApi } from './api/authApi';
import { useAuthStore } from './store/useAuthStore';

import HomePage from './pages/HomePage';
import WatchPage from './pages/WatchPage';
import SearchPage from './pages/SearchPage';
import UploadPage from './pages/UploadPage';
import ChannelPage from './pages/ChannelPage';
import TrendingPage from './pages/TrendingPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import LibraryPage from './pages/LibraryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function App() {
  const { token, updateUser } = useAuthStore();

  useEffect(() => {
    if (token) {
      authApi.getCurrentUser()
        .then((res) => {
          const fetchedUser = res.data?.data || res.data;
          if (fetchedUser && fetchedUser.username) {
            updateUser(fetchedUser);
          }
        })
        .catch(() => {});
    }
  }, [token]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Main Application Layout Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="watch/:id" element={<WatchPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="trending" element={<TrendingPage />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="channel/:id" element={<ChannelPage />} />

          {/* Protected Routes */}
          <Route
            path="upload"
            element={
              <ProtectedRoute>
                <UploadPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Fallback Catch-all Route */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
