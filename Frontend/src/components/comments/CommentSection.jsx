import React, { useState, useEffect } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { commentApi } from '../../api/commentApi';
import { useAuthStore } from '../../store/useAuthStore';
import CommentItem from './CommentItem';
import Button from '../common/Button';
import ErrorBanner from '../common/ErrorBanner';

const CommentSection = ({ videoId }) => {
  const { user: currentUser, isAuthenticated } = useAuthStore();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchCommentsList = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await commentApi.getComments(videoId);
      setComments(res.data?.comments || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to load comments');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (videoId) {
      fetchCommentsList();
    }
  }, [videoId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const res = await commentApi.addComment(videoId, newComment);
      const addedDoc = {
        ...res.data,
        owner: { username: currentUser.username, avatar: currentUser.avatar }
      };
      setComments([addedDoc, ...comments]);
      setNewComment('');
      setSubmitting(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to post comment');
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.deleteComment(commentId);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col gap-4 mt-6">
      <div className="flex items-center gap-2">
        <MessageSquare size={18} className="text-[#cc0000]" />
        <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          Comments ({comments.length})
        </h3>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchCommentsList} />}

      {/* Post Comment Input Form */}
      {isAuthenticated ? (
        <form onSubmit={handleAddComment} className="flex gap-2 items-center">
          <input
            type="text"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:border-[#cc0000] focus:outline-none"
          />
          <Button
            type="submit"
            disabled={submitting || !newComment.trim()}
            variant="primary"
            size="md"
            className="flex items-center gap-1"
          >
            <Send size={16} />
            <span>Post</span>
          </Button>
        </form>
      ) : (
        <div className="p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400">
          Please log in to leave a comment.
        </div>
      )}

      {/* Comments List */}
      <div className="flex flex-col gap-2 mt-2">
        {loading ? (
          <p className="text-xs text-neutral-500 italic">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-neutral-500 italic">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              currentUser={currentUser}
              onDelete={handleDeleteComment}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
