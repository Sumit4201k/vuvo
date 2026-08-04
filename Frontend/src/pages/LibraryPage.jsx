import React, { useState, useEffect } from 'react';
import { Folder } from 'lucide-react';
import { videoApi } from '../api/videoApi';
import VideoCard from '../components/video/VideoCard';
import VideoSkeleton from '../components/video/VideoSkeleton';

const LibraryPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    videoApi.getVideos({ limit: 4 })
      .then((res) => {
        setVideos(res.data?.videos || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <Folder size={22} className="text-[#cc0000]" />
        <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Library & History</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {loading ? (
          <VideoSkeleton count={4} />
        ) : (
          videos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))
        )}
      </div>
    </div>
  );
};

export default LibraryPage;
