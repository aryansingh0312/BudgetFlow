import api from './api';

export const insightService = {
  // POST /api/insights — triggers AI analysis on the backend
  generate: () => api.post('/insights'),
};
