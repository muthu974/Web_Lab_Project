import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'brainblitz_token';

const api = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const checkHealth = () => api.get('/health');
export const loginUser = (data) => api.post('/auth/login', data);
export const registerUser = (data) => api.post('/auth/register', data);
export const fetchMe = () => api.get('/auth/me');
export const fetchQuestions = (params) => api.get('/questions', { params });
export const fetchDailyWorkout = () => api.get('/questions/daily-workout');
export const saveQuizSession = (payload) => api.post('/sessions', payload);

export const fetchDashboard = () => api.get('/sessions/dashboard');
export const fetchMistakes = (params) => api.get('/mistakes', { params });
export const fetchMistakeQuiz = (params) => api.get('/mistakes/quiz', { params });
export const attemptMistake = (id, payload) =>
  api.post(`/mistakes/${id}/attempt`, payload);
export const deleteMistake = (id) => api.delete(`/mistakes/${id}`);
export const fetchCustomQuestions = () => api.get('/questions/custom');
export const createCustomQuestion = (payload) =>
  api.post('/questions/custom', payload);
export const deleteCustomQuestion = (id) =>
  api.delete(`/questions/custom/${id}`);

export default api;
