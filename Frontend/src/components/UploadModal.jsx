import React, { useState } from 'react';
import { X, UploadCloud, Film, Image as ImageIcon, Loader2 } from 'lucide-react';
import { publishVideo } from '../services/api';

const UploadModal = ({ onClose, onSuccess, currentUser }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(60);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="glass-panel p-6 rounded-3xl max-w-sm w-full text-center flex flex-col items-center gap-4">
          <UploadCloud size={48} className="text-purple-400" />
          <h3 className="text-lg font-bold text-gray-100">Sign In Required</h3>
          <p className="text-xs text-gray-400">Please sign in to upload and share videos on Vuvo.</p>
          <button onClick={onClose} className="gradient-btn px-6 py-2.5 rounded-full text-sm font-semibold w-full">
            Close
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !videoFile || !thumbnailFile) {
      setError('Please fill in all fields and select both video and thumbnail files.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('duration', duration);
      formData.append('video', videoFile);
      formData.append('thumbnail', thumbnailFile);

      await publishVideo(formData);
      setLoading(false);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload video. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-xl bg-slate-900 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <UploadCloud size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">Publish New Video</h2>
            <p className="text-xs text-gray-400">Upload to S3 Cloud & Stream via ImageKit CDN</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-300 mb-1.5 block">Video Title</label>
            <input
              type="text"
              placeholder="e.g. Building a Fullstack Video App"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 text-gray-100 text-sm rounded-xl px-4 py-2.5 border border-white/10 focus:border-purple-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-300 mb-1.5 block">Description</label>
            <textarea
              rows={3}
              placeholder="Provide a detailed description of your video..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 text-gray-100 text-sm rounded-xl px-4 py-2.5 border border-white/10 focus:border-purple-500 focus:outline-none"
              required
            />
          </div>

          {/* File Upload Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-1">
            <div className="border border-dashed border-white/20 rounded-2xl p-4 text-center bg-slate-950/50 hover:border-purple-500/50 transition-colors">
              <Film size={24} className="mx-auto mb-2 text-purple-400" />
              <label className="text-xs font-medium text-gray-300 block mb-1">Video File</label>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files[0])}
                className="text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:bg-purple-600/30 file:text-purple-300 hover:file:bg-purple-600/50 cursor-pointer"
                required
              />
            </div>

            <div className="border border-dashed border-white/20 rounded-2xl p-4 text-center bg-slate-950/50 hover:border-purple-500/50 transition-colors">
              <ImageIcon size={24} className="mx-auto mb-2 text-pink-400" />
              <label className="text-xs font-medium text-gray-300 block mb-1">Thumbnail Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setThumbnailFile(e.target.files[0])}
                className="text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:bg-pink-600/30 file:text-pink-300 hover:file:bg-pink-600/50 cursor-pointer"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="gradient-btn py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Uploading to Cloud Storage...</span>
              </>
            ) : (
              <span>Publish Video</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
