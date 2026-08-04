import axiosInstance from './axiosInstance';

export const userApi = {
  getChannelProfile: async (username) => {
    const response = await axiosInstance.get(`/users/${username}`);
    return response.data;
  },

  toggleSubscribe: async (channelId) => {
    const response = await axiosInstance.post(`/subscribers/c/${channelId}`);
    return response.data;
  },
};
