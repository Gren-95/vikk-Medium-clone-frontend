import axios from 'axios';

const API_URL = 'http://localhost:9999';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  withCredentials: true // Enable sending cookies and auth headers
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle common response structures
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timed out. Please try again.'));
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/users', userData);

// User endpoints
export const getUsers = () => api.get('/users');
export const getUser = (id) => api.get(`/users/${id}`);
export const updateUser = (id, userData) => api.put(`/users/${id}`, userData);
export const deleteUser = (id) => api.delete(`/users/${id}`);

// Article endpoints
export const getArticles = () => api.get('/articles');
export const getArticle = (id) => api.get(`/articles/${id}`);
export const createArticle = (articleData) => api.post('/articles', articleData);
export const updateArticle = (id, articleData) => api.put(`/articles/${id}`, articleData);
export const deleteArticle = (id) => api.delete(`/articles/${id}`);

// Tag endpoints
export const getTags = () => api.get('/tags');
export const getTag = (id) => api.get(`/tags/${id}`);
export const createTag = (tagData) => api.post('/tags', tagData);
export const updateTag = (id, tagData) => api.put(`/tags/${id}`, tagData);
export const deleteTag = (id) => api.delete(`/tags/${id}`);

// Article-Tag relationship endpoints
export const getArticleTags = (articleId) => api.get(`/articles/${articleId}/tags`);
export const addArticleTags = async (articleId, tagIds) => {
  try {
    const response = await api.post(`/articles/${articleId}/tags`, { tags: tagIds });
    if (!response.data) {
      throw new Error('No data received from server');
    }
    return response;
  } catch (error) {
    console.error('Error adding tags:', error.response?.data || error.message);
    throw error;
  }
};
export const removeArticleTags = async (articleId, tagIds) => {
  try {
    const response = await api.delete(`/articles/${articleId}/tags`, { 
      data: { tags: tagIds }
    });
    if (!response.data) {
      throw new Error('No data received from server');
    }
    return response;
  } catch (error) {
    console.error('Error removing tags:', error.response?.data || error.message);
    throw error;
  }
};

export default api; 