import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Bell, Users, Video as VideoIcon, Info } from 'lucide-react';
import { userApi } from '../api/userApi';
import { videoApi } from '../api/videoApi';
import { useAuthStore } from '../store/useAuthStore';
import VideoCard from '../components/video/VideoCard';
import Button from '../components/common/Button';
import ErrorBanner from '../components/common/ErrorBanner';

const ChannelPage = () => {
  const { id: username } = useParams();
  const { isAuthenticated } = useAuthStore();

  const [activeTab, setActiveTab] = useState('videos'); // 'videos' | 'about'
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState([]);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchChannelData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch channel details & videos
      const profileRes = await userApi.getChannelProfile(username);
      const profileData = profileRes.data;
      setProfile(profileData);
      setIsSubscribed(profileData?.isSubscribed || false);

      const videosRes = await videoApi.getVideos({ query: username });
      setVideos(videosRes.data?.videos || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to load channel profile.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) {
      fetchChannelData();
    }
  }, [username]);

  const handleSubscribeToggle = async () => {
    if (!isAuthenticated) return alert('Please sign in to subscribe!');
    try {
      await userApi.toggleSubscribe(profile._id);
      setIsSubscribed(!isSubscribed);
      setProfile(prev => ({
        ...prev,
        subscribersCount: isSubscribed ? prev.subscribersCount - 1 : prev.subscribersCount + 1
      }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col gap-4 animate-pulse">
        <div className="w-full h-44 bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800" />
        <div className="h-10 bg-neutral-200 dark:bg-neutral-800 w-1/3" />
      </div>
    );
  }

  if (error || !profile) {
    return <ErrorBanner message={error || 'Channel not found'} onRetry={fetchChannelData} />;
  }

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      {/* Cover Banner */}
      <div className="w-full h-36 sm:h-52 bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800 overflow-hidden relative">
        <img
          src={profile.coverimage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80"}
          alt="Cover"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Channel Header Meta */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-4">
          <img
            src={profile.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"}
            alt={profile.username}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-neutral-300 dark:border-neutral-800 object-cover flex-shrink-0"
          />
          <div className="flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100">
              {profile.Fullname || profile.username}
            </h1>
            <span className="text-xs text-neutral-500 font-mono">@{profile.username}</span>
            <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 flex items-center gap-2">
              <span>{profile.subscribersCount || 0} subscribers</span>
              <span>•</span>
              <span>{videos.length} videos</span>
            </div>
          </div>
        </div>

        <Button
          onClick={handleSubscribeToggle}
          variant={isSubscribed ? "secondary" : "primary"}
          size="md"
          className="flex items-center gap-1.5"
        >
          <Bell size={16} />
          <span>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-4 border-b border-neutral-200 dark:border-neutral-800">
        <button
          onClick={() => setActiveTab('videos')}
          className={`pb-2 px-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'videos'
              ? 'border-[#cc0000] text-[#cc0000]'
              : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <VideoIcon size={16} />
          <span>Videos</span>
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`pb-2 px-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'about'
              ? 'border-[#cc0000] text-[#cc0000]'
              : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
        >
          <Info size={16} />
          <span>About</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'videos' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.length === 0 ? (
            <p className="col-span-full py-12 text-center text-xs text-neutral-500 italic">
              This channel has not uploaded any videos yet.
            </p>
          ) : (
            videos.map((v) => <VideoCard key={v._id} video={v} />)
          )}
        </div>
      ) : (
        <div className="p-6 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-800 dark:text-neutral-200 flex flex-col gap-3">
          <h3 className="font-bold text-base">Channel Details</h3>
          <p>Email: {profile.Email || 'Private'}</p>
          <p>Joined Vuvo Platform</p>
        </div>
      )}
    </div>
  );
};

export default ChannelPage;
