import axiosInstance from './axiosInstance';

export const videoApi = {
  getVideos: async (params = {}) => {
    const response = await axiosInstance.get('/video', { params });
    return response.data;
  },

  getVideoById: async (id) => {
    const response = await axiosInstance.get(`/video/v/${id}`);
    return response.data;
  },

  publishVideo: async (formData) => {
    const response = await axiosInstance.post('/video/videoUpload/publish', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
