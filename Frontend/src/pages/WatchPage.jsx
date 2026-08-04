import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ThumbsUp, Bell, ChevronDown, ChevronUp } from 'lucide-react';
import { videoApi } from '../api/videoApi';
import { likeApi } from '../api/likeApi';
import { userApi } from '../api/userApi';
import { useAuthStore } from '../store/useAuthStore';
import { formatCount, formatTimeAgo } from '../utils/formatters';
import CommentSection from '../components/comments/CommentSection';
import Button from '../components/common/Button';
import ErrorBanner from '../components/common/ErrorBanner';

const WatchPage = () => {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuthStore();

  const [video, setVideo] = useState(null);
  const [recommendedVideos, setRecommendedVideos] = useState([]);
  const [likes, setLikes] = useState({ totalLikes: 0, isLiked: false });
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWatchData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Video Details
      const videoRes = await videoApi.getVideoById(id);
      const videoData = videoRes.data;
      setVideo(videoData);

      // 2. Fetch Likes
      likeApi.getLikes(id)
        .then((res) => setLikes(res.data || { totalLikes: 0, isLiked: false }))
        .catch(() => {});

      // 3. Fetch Recommended Videos
      videoApi.getVideos({ limit: 6 })
        .then((res) => setRecommendedVideos((res.data?.videos || []).filter(v => v._id !== id)))
        .catch(() => {});

      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load video.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchWatchData();
    }
  }, [id]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) return alert('Please sign in to like videos!');
    try {
      const res = await likeApi.toggleLike(id);
      setLikes(prev => ({
        totalLikes: res.data.isLiked ? prev.totalLikes + 1 : prev.totalLikes - 1,
        isLiked: res.data.isLiked
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubscribeToggle = async () => {
    if (!isAuthenticated) return alert('Please sign in to subscribe!');
    try {
      const channelId = video.owner?._id || video.owner;
      await userApi.toggleSubscribe(channelId);
      setIsSubscribed(!isSubscribed);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col gap-4 animate-pulse">
        <div className="w-full aspect-video bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800" />
        <div className="h-6 bg-neutral-200 dark:bg-neutral-800 w-3/4" />
      </div>
    );
  }

  if (error || !video) {
    return <ErrorBanner message={error || 'Video not found'} onRetry={fetchWatchData} />;
  }

  const ownerName = video.owner?.username || video.owner?.Fullname || 'Creator';
  const ownerAvatar = video.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80";

  return (
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
      {/* Primary Left Column: Player, Meta, Description & Comments */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Video Player Box */}
        <div className="w-full aspect-video bg-black border border-neutral-300 dark:border-neutral-800 overflow-hidden">
          <video
            src={video.videoFile}
            controls
            autoPlay
            poster={video.thumbnail}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Video Title */}
        <h1 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-neutral-100 mt-4 leading-tight">
          {video.title}
        </h1>

        {/* Channel Row & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 my-2 border-y border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <Link to={`/channel/${ownerName}`}>
              <img
                src={ownerAvatar}
                alt={ownerName}
                className="w-10 h-10 rounded-full border border-neutral-300 dark:border-neutral-800 object-cover"
              />
            </Link>
            <div>
              <Link to={`/channel/${ownerName}`} className="font-semibold text-sm text-neutral-900 dark:text-neutral-100 hover:text-[#cc0000]">
                {ownerName}
              </Link>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Creator Channel</p>
            </div>
            <Button
              onClick={handleSubscribeToggle}
              variant={isSubscribed ? "secondary" : "primary"}
              size="sm"
              className="ml-3 flex items-center gap-1.5"
            >
              <Bell size={14} />
              <span>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handleLikeToggle}
              variant={likes.isLiked ? "primary" : "secondary"}
              size="sm"
              className="flex items-center gap-1.5"
            >
              <ThumbsUp size={16} className={likes.isLiked ? 'fill-white' : ''} />
              <span>{formatCount(likes.totalLikes)}</span>
            </Button>
          </div>
        </div>

        {/* Expandable Description Box */}
        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
          <div className="flex items-center gap-2 font-semibold text-neutral-600 dark:text-neutral-400 mb-2">
            <span>{formatCount(video.views || 0)} views</span>
            <span>•</span>
            <span>{formatTimeAgo(video.createdAt)}</span>
          </div>
          
          <p className={`${!showFullDescription && 'line-clamp-3'} whitespace-pre-line`}>
            {video.description}
          </p>

          {video.description?.length > 150 && (
            <button
              onClick={() => setShowFullDescription(!showFullDescription)}
              className="mt-2 text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showFullDescription ? 'Show Less' : 'Show More'}</span>
              {showFullDescription ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
        </div>

        {/* Comments Component */}
        <CommentSection videoId={id} />
      </div>

      {/* Secondary Right Column: Recommended Videos */}
      <div className="w-full lg:w-80 flex flex-col gap-4 flex-shrink-0">
        <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider">
          Recommended Videos
        </h3>
        <div className="flex flex-col gap-3">
          {recommendedVideos.map((recVideo) => (
            <Link
              key={recVideo._id}
              to={`/watch/${recVideo._id}`}
              className="flex gap-3 group bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-2 hover:border-neutral-400 dark:hover:border-neutral-700 transition-colors"
            >
              <div className="w-28 aspect-video bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800 flex-shrink-0 overflow-hidden">
                <img
                  src={recVideo.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"}
                  alt={recVideo.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-2 leading-snug group-hover:text-[#cc0000]">
                  {recVideo.title}
                </h4>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 truncate">
                  {recVideo.owner?.username || 'Creator'}
                </span>
                <span className="text-[10px] text-neutral-400 mt-0.5">
                  {formatCount(recVideo.views || 0)} views
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WatchPage;
