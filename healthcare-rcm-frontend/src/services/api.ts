import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export const authService = {
  login: async (username: string, password: string) => {
    const response = await api.post('/login', { username, password });
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await api.get('/me');
    return response.data;
  },
};

export const claimsService = {
  getClaims: async (page = 1, pageSize = 50) => {
    const response = await api.get(`/claims?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },
  uploadCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/claims/upload-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  updateClaim: async (id: number, data: any) => {
    const response = await api.put(`/claims/${id}`, data);
    return response.data;
  },
  exportCsv: async () => {
    const response = await api.get('/claims/export-csv', { responseType: 'blob' });
    return response.data;
  },
};

export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
};

export const usersService = {
  getUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },
  createUser: async (userData: any) => {
    const response = await api.post('/users', userData);
    return response.data;
  },
  updateUser: async (id: number, userData: any) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },
  deleteUser: async (id: number) => {
    await api.delete(`/users/${id}`);
  },
};

export const ticketsService = {
  getTickets: async () => {
    const response = await api.get('/tickets');
    return response.data;
  },
  createTicket: async (ticketData: any) => {
    const response = await api.post('/tickets', ticketData);
    return response.data;
  },
  assignTicket: async (id: number, assignedTo: string) => {
    const response = await api.post(`/tickets/${id}/assign`, { assignedTo });
    return response.data;
  },
  updateTicket: async (id: number, data: any) => {
    const response = await api.put(`/tickets/${id}`, data);
    return response.data;
  },
};

export const automationService = {
  assignClaims: async (claimIds: number[]) => {
    const response = await api.post('/automation/assign-claims', { claimIds });
    return response.data;
  },
  generateAppeal: async (appealData: any) => {
    const response = await api.post('/automation/generate-appeal', appealData);
    return response.data;
  },
  scheduleFollowups: async (claimIds: number[]) => {
    const response = await api.post('/automation/schedule-followups', { claimIds });
    return response.data;
  },
  getMetrics: async () => {
    const response = await api.get('/automation/metrics');
    return response.data;
  },
};
