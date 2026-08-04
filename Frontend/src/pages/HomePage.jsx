import React, { useState, useEffect } from 'react';
import { videoApi } from '../api/videoApi';
import VideoCard from '../components/video/VideoCard';
import VideoSkeleton from '../components/video/VideoSkeleton';
import ErrorBanner from '../components/common/ErrorBanner';

const HomePage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHomeVideos = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await videoApi.getVideos();
      setVideos(res.data?.videos || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load videos. Make sure backend is running.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomeVideos();
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {error && <ErrorBanner message={error} onRetry={fetchHomeVideos} />}

      {/* Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
        {loading ? (
          <VideoSkeleton count={8} />
        ) : videos.length === 0 ? (
          <div className="col-span-full py-16 text-center border border-dashed border-neutral-300 dark:border-neutral-800">
            <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">No Videos Found</h3>
            <p className="text-xs text-neutral-500 mt-1">Be the first to upload a video to Vuvo!</p>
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

export default HomePage;
