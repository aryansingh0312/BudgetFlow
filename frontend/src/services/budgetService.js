import api from './api';

export const budgetService = {
  getCurrent:      ()            => api.get('/budgets/current'),
  getByMonth:      (month, year) => api.get(`/budgets/${month}/${year}`),
  setBudget:       (data)        => api.post('/budgets', data),
  getAll:          ()            => api.get('/budgets'),
  delete:          (id)          => api.delete(`/budgets/${id}`),
};
