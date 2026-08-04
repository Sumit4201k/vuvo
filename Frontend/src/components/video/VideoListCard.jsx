import React from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, formatCount, formatTimeAgo } from '../../utils/formatters';

const VideoListCard = ({ video }) => {
  const ownerName = video.owner?.username || video.owner?.Fullname || 'Creator';
  const ownerAvatar = video.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80";

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-2 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-700 transition-colors">
      {/* Thumbnail Left */}
      <Link to={`/watch/${video._id}`} className="relative sm:w-64 aspect-video bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800 overflow-hidden flex-shrink-0">
        <img
          src={video.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"}
          alt={video.title}
          className="w-full h-full object-cover"
        />
        {video.duration > 0 && (
          <span className="absolute bottom-1 right-1 bg-black/90 text-white text-[11px] font-mono px-1.5 py-0.5 rounded-[1px]">
            {formatDuration(video.duration)}
          </span>
        )}
      </Link>

      {/* Details Right */}
      <div className="flex flex-col justify-start flex-1 py-1">
        <Link to={`/watch/${video._id}`} className="text-base font-semibold text-neutral-900 dark:text-neutral-100 hover:text-[#cc0000] dark:hover:text-[#cc0000] line-clamp-2">
          {video.title}
        </Link>
        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 flex items-center gap-1">
          <span>{formatCount(video.views || 0)} views</span>
          <span>•</span>
          <span>{formatTimeAgo(video.createdAt)}</span>
        </div>

        {/* Creator Row */}
        <Link to={`/channel/${ownerName}`} className="flex items-center gap-2 my-3">
          <img
            src={ownerAvatar}
            alt={ownerName}
            className="w-6 h-6 rounded-full border border-neutral-300 dark:border-neutral-700 object-cover"
          />
          <span className="text-xs text-neutral-700 dark:text-neutral-300 font-medium hover:text-neutral-900 dark:hover:text-white">
            {ownerName}
          </span>
        </Link>

        <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
          {video.description}
        </p>
      </div>
    </div>
  );
};

export default VideoListCard;
