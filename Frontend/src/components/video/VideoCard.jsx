import React from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, formatCount, formatTimeAgo } from '../../utils/formatters';

const VideoCard = ({ video }) => {
  const ownerName = video.owner?.username || video.owner?.Fullname || 'Creator';
  const ownerAvatar = video.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80";

  return (
    <div className="flex flex-col gap-2 group">
      {/* Thumbnail Container */}
      <Link to={`/watch/${video._id}`} className="relative aspect-video bg-neutral-200 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-800 overflow-hidden block">
        <img
          src={video.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"}
          alt={video.title}
          className="w-full h-full object-cover group-hover:opacity-95 transition-opacity"
        />
        {video.duration > 0 && (
          <span className="absolute bottom-1 right-1 bg-black/90 text-white text-[11px] font-mono px-1.5 py-0.5 rounded-[1px]">
            {formatDuration(video.duration)}
          </span>
        )}
      </Link>

      {/* Meta Container */}
      <div className="flex gap-2.5 items-start mt-1">
        <Link to={`/channel/${ownerName}`} className="flex-shrink-0">
          <img
            src={ownerAvatar}
            alt={ownerName}
            className="w-8 h-8 rounded-full border border-neutral-300 dark:border-neutral-800 object-cover"
          />
        </Link>
        <div className="flex flex-col min-w-0 flex-1">
          <Link to={`/watch/${video._id}`} className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-2 leading-tight hover:text-[#cc0000] dark:hover:text-[#cc0000] transition-colors">
            {video.title}
          </Link>
          <Link to={`/channel/${ownerName}`} className="text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 mt-1 truncate">
            {ownerName}
          </Link>
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 flex items-center gap-1">
            <span>{formatCount(video.views || 0)} views</span>
            <span>•</span>
            <span>{formatTimeAgo(video.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
