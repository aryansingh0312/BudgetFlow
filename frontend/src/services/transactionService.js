import api from './api';

export const transactionService = {
  getAll:    (params) => api.get('/transactions', { params }),
  getById:   (id)     => api.get(`/transactions/${id}`),
  getSummary:()       => api.get('/transactions/summary'),
  create:    (data)   => api.post('/transactions', data),
  update:    (id, data) => api.put(`/transactions/${id}`, data),
  remove:    (id)     => api.delete(`/transactions/${id}`),
};
