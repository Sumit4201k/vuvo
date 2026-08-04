import axiosInstance from './axiosInstance';

export const likeApi = {
  getLikes: async (videoId) => {
    const response = await axiosInstance.get(`/likes/v/${videoId}`);
    return response.data;
  },

  toggleLike: async (videoId) => {
    const response = await axiosInstance.post(`/likes/toggle/v/${videoId}`);
    return response.data;
  },
};
