import axiosInstance from './axiosInstance';

export const authApi = {
  login: (payload) => axiosInstance.post('/auth/login', payload).then((res) => res.data),
  me: () => axiosInstance.get('/auth/me').then((res) => res.data),
};
