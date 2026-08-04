import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Loader2, Play, Upload } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../store/useAuthStore';
import Button from '../components/common/Button';
import ErrorBanner from '../components/common/ErrorBanner';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [coverImage, setCoverImage] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullname || !username || !email || !password || !avatar) {
      setError('Full Name, Username, Email, Password, and Avatar image are required.');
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
      if (coverImage) {
        formData.append('coverimage', coverImage);
      }

      await authApi.register(formData);

      // Auto login after successful registration
      const loginRes = await authApi.login({ Email: email, password });
      const resData = loginRes.data?.data || loginRes.data;

      const userObj = resData?.user || resData?.Createduser || resData;
      const token = resData?.AccesTocken || resData?.accessToken;

      setAuth(userObj, token);
      setLoading(false);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed. Try a different username/email.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-[#cc0000] flex items-center justify-center text-white">
            <Play size={20} className="fill-white ml-0.5" />
          </div>
          <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Create Vuvo Account</h1>
          <p className="text-xs text-neutral-500">Join the next-generation video streaming platform</p>
        </div>

        {error && <ErrorBanner message={error} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 block uppercase tracking-wider">
                Full Name *
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 block uppercase tracking-wider">
                Username *
              </label>
              <input
                type="text"
                placeholder="johndoe99"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 block uppercase tracking-wider">
              Email Address *
            </label>
            <input
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1 block uppercase tracking-wider">
              Password *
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

          {/* File Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-1">
            <div className="p-3 bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 text-center">
              <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 block mb-1">Avatar Image *</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setAvatar(e.target.files[0])}
                className="text-xs text-neutral-500 w-full"
                required
              />
            </div>

            <div className="p-3 bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 text-center">
              <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 block mb-1">Cover Image (Optional)</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImage(e.target.files[0])}
                className="text-xs text-neutral-500 w-full"
              />
            </div>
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
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Register Account</span>
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 text-center text-xs text-neutral-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#cc0000] hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
