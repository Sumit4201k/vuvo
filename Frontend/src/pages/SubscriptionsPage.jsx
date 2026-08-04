import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { videoApi } from '../api/videoApi';
import VideoCard from '../components/video/VideoCard';
import VideoSkeleton from '../components/video/VideoSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';

const SubscriptionsPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSubscriptionsFeed = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await videoApi.getVideos();
      setVideos(res.data?.videos || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to load subscription feed.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionsFeed();
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <Users size={22} className="text-[#cc0000]" />
        <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Subscriptions Feed</h1>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchSubscriptionsFeed} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
        {loading ? (
          <VideoSkeleton count={8} />
        ) : videos.length === 0 ? (
          <div className="col-span-full py-16 text-center border border-dashed border-neutral-300 dark:border-neutral-800">
            <p className="text-xs text-neutral-500">No videos from your subscribed channels yet.</p>
          </div>
        ) : (
          videos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))
        )}
      </div>
    </div>
  );
};

export default SubscriptionsPage;
