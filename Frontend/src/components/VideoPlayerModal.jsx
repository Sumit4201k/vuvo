import React, { useState, useEffect } from 'react';
import { X, ThumbsUp, Send, Trash2, Eye, Bell, CheckCircle } from 'lucide-react';
import { getLikes, toggleLike, getComments, addComment, deleteComment, toggleSubscribe } from '../services/api';

const VideoPlayerModal = ({ video, onClose, currentUser }) => {
  const [likes, setLikes] = useState({ totalLikes: 0, isLiked: false });
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loadingComments, setLoadingComments] = useState(true);

  useEffect(() => {
    if (video?._id) {
      // Fetch likes
      getLikes(video._id)
        .then(res => setLikes(res.data || { totalLikes: 0, isLiked: false }))
        .catch(() => {});

      // Fetch comments
      getComments(video._id)
        .then(res => {
          setComments(res.data?.comments || []);
          setLoadingComments(false);
        })
        .catch(() => setLoadingComments(false));
    }
  }, [video]);

  const handleLikeToggle = async () => {
    if (!currentUser) return alert('Please sign in to like videos!');
    try {
      const res = await toggleLike(video._id);
      setLikes(prev => ({
        totalLikes: res.data.isLiked ? prev.totalLikes + 1 : prev.totalLikes - 1,
        isLiked: res.data.isLiked
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubscribeToggle = async () => {
    if (!currentUser) return alert('Please sign in to subscribe!');
    try {
      await toggleSubscribe(video.owner?._id || video.owner);
      setIsSubscribed(!isSubscribed);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCommentSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert('Please sign in to comment!');
    if (!newComment.trim()) return;

    try {
      const res = await addComment(video._id, newComment);
      const addedDoc = {
        ...res.data,
        owner: { username: currentUser.username, avatar: currentUser.avatar }
      };
      setComments([addedDoc, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      console.error(err);
    }
  };

  if (!video) return null;

  const ownerName = video.owner?.Fullname || video.owner?.username || 'Vuvo Creator';
  const ownerAvatar = video.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl my-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-white/20 text-gray-300 hover:text-white backdrop-blur-md transition-all cursor-pointer"
        >
          <X size={20} />
        </button>

        {/* Video Player */}
        <div className="w-full aspect-video bg-black relative">
          <video
            src={video.videoFile}
            controls
            autoPlay
            poster={video.thumbnail}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Video Information & Controls */}
        <div className="p-6 flex flex-col gap-6 max-h-[50vh] overflow-y-auto">
          <div>
            <h2 className="text-xl font-bold text-gray-100">{video.title}</h2>
            <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
              <span className="flex items-center gap-1">
                <Eye size={14} />
                {video.views || 0} views
              </span>
              <span>•</span>
              <span>Published on Vuvo</span>
            </div>
          </div>

          {/* Creator Profile & Interactive Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={ownerAvatar}
                alt={ownerName}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-purple-500/50"
              />
              <div>
                <h4 className="font-semibold text-gray-100 flex items-center gap-1.5">
                  {ownerName}
                  <CheckCircle size={14} className="text-purple-400 fill-purple-400/20" />
                </h4>
                <p className="text-xs text-gray-400">Creator Channel</p>
              </div>
              <button
                onClick={handleSubscribeToggle}
                className={`ml-4 px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSubscribed 
                    ? 'bg-white/10 hover:bg-white/15 text-gray-300' 
                    : 'gradient-btn shadow-lg shadow-purple-500/20'
                }`}
              >
                <Bell size={14} />
                <span>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
              </button>
            </div>

            {/* Like Action */}
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
                likes.isLiked
                  ? 'bg-purple-600/30 text-purple-300 border-purple-500/50 shadow-md shadow-purple-500/20'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/10'
              }`}
            >
              <ThumbsUp size={18} className={likes.isLiked ? 'fill-purple-400 text-purple-400' : ''} />
              <span>{likes.totalLikes}</span>
            </button>
          </div>

          {/* Video Description Box */}
          <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-sm text-gray-300 leading-relaxed">
            <p className="whitespace-pre-line">{video.description}</p>
          </div>

          {/* Comments Section */}
          <div className="flex flex-col gap-4 pt-2">
            <h3 className="text-base font-bold text-gray-100">
              Comments ({comments.length})
            </h3>

            {/* Add Comment Input */}
            <form onSubmit={handleAddCommentSubmit} className="flex gap-3">
              <input
                type="text"
                placeholder={currentUser ? "Add a comment..." : "Sign in to add a comment"}
                value={newComment}
                disabled={!currentUser}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 bg-slate-950 text-gray-100 placeholder-gray-500 text-sm rounded-xl px-4 py-2.5 border border-white/10 focus:border-purple-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!currentUser || !newComment.trim()}
                className="gradient-btn px-4 py-2.5 rounded-xl disabled:opacity-50 flex items-center justify-center"
              >
                <Send size={16} />
              </button>
            </form>

            {/* Comments List */}
            <div className="flex flex-col gap-3 mt-2">
              {loadingComments ? (
                <p className="text-xs text-gray-500 italic">Loading comments...</p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-gray-500 italic">No comments yet. Be the first to comment!</p>
              ) : (
                comments.map((comment) => {
                  const isOwner = currentUser && (comment.owner?._id === currentUser._id || comment.owner === currentUser._id);
                  return (
                    <div key={comment._id} className="flex items-start justify-between gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="flex items-start gap-3">
                        <img
                          src={comment.owner?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80"}
                          alt="avatar"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <span className="text-xs font-semibold text-gray-300">
                            {comment.owner?.username || 'User'}
                          </span>
                          <p className="text-sm text-gray-200 mt-0.5">{comment.content}</p>
                        </div>
                      </div>
                      {isOwner && (
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="text-gray-500 hover:text-red-400 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerModal;
