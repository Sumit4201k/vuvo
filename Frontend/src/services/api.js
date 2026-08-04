import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v2';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send HTTP-only JWT cookies automatically
});

// Video Endpoints
export const getVideos = async (query = '', page = 1) => {
  const response = await api.get(`/video`, { params: { query, page } });
  return response.data;
};

export const getVideoDetails = async (videoId) => {
  const response = await api.get(`/video/v/${videoId}`);
  return response.data;
};

export const publishVideo = async (formData) => {
  const response = await api.post(`/video/videoUpload/publish`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

// Auth Endpoints
export const registerUser = async (formData) => {
  const response = await api.post(`/users/register`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post(`/users/login`, credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get(`/users/getCurrentUser`);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post(`/users/logout`);
  return response.data;
};

// Like Endpoints
export const getLikes = async (videoId) => {
  const response = await api.get(`/likes/v/${videoId}`);
  return response.data;
};

export const toggleLike = async (videoId) => {
  const response = await api.post(`/likes/toggle/v/${videoId}`);
  return response.data;
};

// Comment Endpoints
export const getComments = async (videoId, page = 1) => {
  const response = await api.get(`/comments/v/${videoId}`, { params: { page } });
  return response.data;
};

export const addComment = async (videoId, content) => {
  const response = await api.post(`/comments/v/${videoId}`, { content });
  return response.data;
};

export const deleteComment = async (commentId) => {
  const response = await api.delete(`/comments/c/${commentId}`);
  return response.data;
};

// Subscription Endpoints
export const toggleSubscribe = async (channelId) => {
  const response = await api.post(`/subscribers/c/${channelId}`);
  return response.data;
};

export default api;
