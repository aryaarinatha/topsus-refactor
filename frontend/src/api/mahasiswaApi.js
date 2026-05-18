import axiosInstance from './axiosInstance';

export const mahasiswaApi = {
  list: () => axiosInstance.get('/mahasiswa').then((res) => res.data),
  detail: (id) => axiosInstance.get(`/mahasiswa/${id}`).then((res) => res.data),
  create: (payload) => axiosInstance.post('/mahasiswa', payload).then((res) => res.data),
  update: (id, payload) => axiosInstance.put(`/mahasiswa/${id}`, payload).then((res) => res.data),
  remove: (id) => axiosInstance.delete(`/mahasiswa/${id}`).then((res) => res.data),
};
