import axiosInstance from './axiosInstance';

export const commentApi = {
  getComments: async (videoId, params = {}) => {
    const response = await axiosInstance.get(`/comments/v/${videoId}`, { params });
    return response.data;
  },

  addComment: async (videoId, content) => {
    const response = await axiosInstance.post(`/comments/v/${videoId}`, { content });
    return response.data;
  },

  deleteComment: async (commentId) => {
    const response = await axiosInstance.delete(`/comments/c/${commentId}`);
    return response.data;
  },
};
