import axiosInstance from './axiosInstance';

export const dosenApi = {
  list: () => axiosInstance.get('/dosen').then((res) => res.data),
  detail: (id) => axiosInstance.get(`/dosen/${id}`).then((res) => res.data),
  create: (payload) => axiosInstance.post('/dosen', payload).then((res) => res.data),
  update: (id, payload) => axiosInstance.put(`/dosen/${id}`, payload).then((res) => res.data),
  remove: (id) => axiosInstance.delete(`/dosen/${id}`).then((res) => res.data),
};
