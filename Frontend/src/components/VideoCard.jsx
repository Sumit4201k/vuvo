import React from 'react';
import { Eye, Clock } from 'lucide-react';

const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const VideoCard = ({ video, onClick }) => {
  const ownerName = video.owner?.Fullname || video.owner?.username || 'Vuvo Creator';
  const ownerAvatar = video.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80";

  return (
    <div 
      onClick={() => onClick(video)}
      className="glass-card rounded-2xl overflow-hidden cursor-pointer flex flex-col group animate-fade-in"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
        <img
          src={video.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
        
        {/* Duration Badge */}
        {video.duration > 0 && (
          <span className="absolute bottom-2.5 right-2.5 bg-black/80 backdrop-blur-md text-white text-[11px] font-semibold px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1">
            <Clock size={10} />
            {formatDuration(video.duration)}
          </span>
        )}
      </div>

      {/* Details Container */}
      <div className="p-4 flex gap-3 flex-1">
        <img
          src={ownerAvatar}
          alt={ownerName}
          className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-500/30 flex-shrink-0 mt-0.5"
        />
        <div className="flex flex-col flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-100 line-clamp-2 leading-snug group-hover:text-purple-400 transition-colors">
            {video.title}
          </h3>
          <p className="text-xs font-medium text-gray-400 mt-1 truncate">
            {ownerName}
          </p>
          <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-1">
            <span className="flex items-center gap-1">
              <Eye size={12} />
              {video.views || 0} views
            </span>
            <span>•</span>
            <span>Recently</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
