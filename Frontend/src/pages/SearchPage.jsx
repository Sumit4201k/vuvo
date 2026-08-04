import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { videoApi } from '../api/videoApi';
import VideoListCard from '../components/video/VideoListCard';
import ErrorBanner from '../components/common/ErrorBanner';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSearchResults = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await videoApi.getVideos({ query });
      setVideos(res.data?.videos || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to load search results.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearchResults();
  }, [query]);

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-4">
      <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        Search results for "{query}"
      </h2>

      {error && <ErrorBanner message={error} onRetry={fetchSearchResults} />}

      {loading ? (
        <div className="flex flex-col gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-neutral-300 dark:border-neutral-800">
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">No Results Found</h3>
          <p className="text-xs text-neutral-500 mt-1">Try searching with a different keyword.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {videos.map((video) => (
            <VideoListCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
