import axiosInstance from './axiosInstance';

export const authApi = {
  login: async (credentials) => {
    const response = await axiosInstance.post('/users/login', credentials);
    return response.data;
  },

  register: async (formData) => {
    const response = await axiosInstance.post('/users/register', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  logout: async () => {
    const response = await axiosInstance.post('/users/logout');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await axiosInstance.get('/users/getCurrentUser');
    return response.data;
  },
};
