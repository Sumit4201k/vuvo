import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Film, Image as ImageIcon, Loader2 } from 'lucide-react';
import { videoApi } from '../api/videoApi';
import Button from '../components/common/Button';
import ErrorBanner from '../components/common/ErrorBanner';

const UploadPage = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(60);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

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

      await videoApi.publishVideo(formData);
      setLoading(false);
      setSuccess(true);
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload video. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800 mb-6">
        <UploadCloud size={24} className="text-[#cc0000]" />
        <div>
          <h1 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Upload Video</h1>
          <p className="text-xs text-neutral-500">Publish your video to S3 Cloud & Stream via ImageKit CDN</p>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {success && (
        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-[2px] text-xs text-green-600 dark:text-green-400 mb-4">
          Video published successfully! Redirecting to home...
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1.5 block uppercase tracking-wider">
            Video Title *
          </label>
          <input
            type="text"
            placeholder="e.g. Building a Fullstack Video App"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
            required
          />
        </div>

        <div>
          <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1.5 block uppercase tracking-wider">
            Description *
          </label>
          <textarea
            rows={4}
            placeholder="Provide a detailed description of your video..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 text-sm px-3.5 py-2 border border-neutral-300 dark:border-neutral-800 focus:outline-none focus:border-[#cc0000]"
            required
          />
        </div>

        {/* File Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
          <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 text-center flex flex-col items-center">
            <Film size={24} className="text-[#cc0000] mb-2" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">Select Video File *</span>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files[0])}
              className="text-xs text-neutral-500 cursor-pointer"
              required
            />
          </div>

          <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 text-center flex flex-col items-center">
            <ImageIcon size={24} className="text-neutral-500 mb-2" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1">Select Thumbnail Image *</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnailFile(e.target.files[0])}
              className="text-xs text-neutral-500 cursor-pointer"
              required
            />
          </div>
        </div>

        {/* Upload Progress Bar Indicator */}
        {loading && (
          <div className="flex flex-col gap-1 my-2">
            <div className="flex justify-between text-xs text-neutral-500">
              <span>Uploading to S3 Cloud Storage...</span>
              <span>Processing...</span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 overflow-hidden">
              <div className="bg-[#cc0000] h-full w-3/4 animate-pulse" />
            </div>
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          variant="primary"
          size="lg"
          className="w-full mt-2 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <span>Publish Video</span>
          )}
        </Button>
      </form>
    </div>
  );
};

export default UploadPage;
