import axiosInstance from './axiosInstance';

export const userApi = {
  list: () => axiosInstance.get('/users').then((res) => res.data),
  detail: (id) => axiosInstance.get(`/users/${id}`).then((res) => res.data),
  create: (payload) => axiosInstance.post('/users', payload).then((res) => res.data),
  update: (id, payload) => axiosInstance.put(`/users/${id}`, payload).then((res) => res.data),
  remove: (id) => axiosInstance.delete(`/users/${id}`).then((res) => res.data),
};
