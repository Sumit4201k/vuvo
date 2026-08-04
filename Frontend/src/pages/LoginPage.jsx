import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Loader2, Play } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../store/useAuthStore';
import Button from '../components/common/Button';
import ErrorBanner from '../components/common/ErrorBanner';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuthStore();

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailOrUsername || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Determine if email or username was typed
      const payload = emailOrUsername.includes('@')
        ? { Email: emailOrUsername, password }
        : { username: emailOrUsername, password };

      const res = await authApi.login(payload);
      const resData = res.data?.data || res.data;
      const userObj = resData?.user || resData?.Createduser || resData;
      const token = resData?.AccesTocken || resData?.accessToken || localStorage.getItem('accessToken');

      setAuth(userObj, token);
      setLoading(false);
      navigate(from, { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data?.error || 'Invalid credentials.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-[#cc0000] flex items-center justify-center text-white">
            <Play size={20} className="fill-white ml-0.5" />
          </div>
          <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Sign in to Vuvo</h1>
          <p className="text-xs text-neutral-500">Access your subscriptions, likes & uploads</p>
        </div>

        {error && <ErrorBanner message={error} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 block uppercase tracking-wider">
              Email or Username
            </label>
            <input
              type="text"
              placeholder="e.g. creator@gmail.com"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 block uppercase tracking-wider">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            variant="primary"
            size="lg"
            className="w-full mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>Sign In</span>
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 text-center text-xs text-neutral-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-bold text-[#cc0000] hover:underline">
            Register now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
