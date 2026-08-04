import React, { useState } from 'react';
import { X, Lock, User, Mail, Image as ImageIcon, Loader2 } from 'lucide-react';
import { loginUser, registerUser } from '../services/api';

const AuthModal = ({ onClose, onLoginSuccess }) => {
  const [tab, setTab] = useState('login'); // 'login' or 'register'
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register State
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [coverImage, setCoverImage] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await loginUser({
        Email: loginEmail,
        password: loginPassword,
      });
      setLoading(false);
      onLoginSuccess(res.data.user);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Login failed.');
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!avatar) {
      setError('Avatar image is required for registration.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('Fullname', fullname);
      formData.append('username', username);
      formData.append('Email', email);
      formData.append('password', password);
      formData.append('avatar', avatar);
      if (coverImage) formData.append('coverimage', coverImage);

      await registerUser(formData);
      
      // Auto login after registration
      const loginRes = await loginUser({ Email: email, password });
      setLoading(false);
      onLoginSuccess(loginRes.data.user);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Registration failed.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={20} />
        </button>

        {/* Tab Header */}
        <div className="flex bg-slate-950 p-1.5 rounded-2xl mb-6 border border-white/5">
          <button
            onClick={() => { setTab('login'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'login' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'register' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
            {error}
          </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-300 mb-1.5 block">Email / Username</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter email or username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-950 text-gray-100 text-sm rounded-xl pl-10 pr-4 py-2.5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  required
                />
                <Mail size={16} className="absolute left-3.5 top-3 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-300 mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-slate-950 text-gray-100 text-sm rounded-xl pl-10 pr-4 py-2.5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  required
                />
                <Lock size={16} className="absolute left-3.5 top-3 text-gray-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gradient-btn py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <span>Sign In</span>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <label className="text-xs font-semibold text-gray-300 mb-1 block">Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                className="w-full bg-slate-950 text-gray-100 text-xs rounded-xl px-3.5 py-2 border border-white/10 focus:border-purple-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-300 mb-1 block">Username</label>
              <input
                type="text"
                placeholder="johndoe123"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 text-gray-100 text-xs rounded-xl px-3.5 py-2 border border-white/10 focus:border-purple-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-300 mb-1 block">Email Address</label>
              <input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 text-gray-100 text-xs rounded-xl px-3.5 py-2 border border-white/10 focus:border-purple-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-300 mb-1 block">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 text-gray-100 text-xs rounded-xl px-3.5 py-2 border border-white/10 focus:border-purple-500 focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <div>
                <label className="text-[11px] font-semibold text-gray-400 mb-1 block">Avatar (Required)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatar(e.target.files[0])}
                  className="text-[10px] text-gray-400 file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-purple-600/30 file:text-purple-300 cursor-pointer"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-400 mb-1 block">Cover Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverImage(e.target.files[0])}
                  className="text-[10px] text-gray-400 file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-pink-600/30 file:text-pink-300 cursor-pointer"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gradient-btn py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <span>Create Account</span>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
