import React from 'react';
import { Trash2 } from 'lucide-react';
import { formatTimeAgo } from '../../utils/formatters';

const CommentItem = ({ comment, currentUser, onDelete }) => {
  const isOwner = currentUser && (
    comment.owner?._id === currentUser._id || 
    comment.owner === currentUser._id
  );

  const ownerName = comment.owner?.username || 'User';
  const ownerAvatar = comment.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80";

  return (
    <div className="flex items-start justify-between gap-3 p-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <img
          src={ownerAvatar}
          alt={ownerName}
          className="w-8 h-8 rounded-full border border-neutral-300 dark:border-neutral-800 object-cover flex-shrink-0 mt-0.5"
        />
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              {ownerName}
            </span>
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {formatTimeAgo(comment.createdAt)}
            </span>
          </div>
          <p className="text-sm text-neutral-800 dark:text-neutral-200 mt-1 whitespace-pre-wrap leading-snug">
            {comment.content}
          </p>
        </div>
      </div>
      {isOwner && (
        <button
          onClick={() => onDelete(comment._id)}
          title="Delete Comment"
          className="p-1 text-neutral-400 hover:text-red-500 transition-colors flex-shrink-0"
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
};

export default CommentItem;
