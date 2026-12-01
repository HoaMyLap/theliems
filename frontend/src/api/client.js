import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Gắn JWT token vào request header nếu có
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Bắt lỗi chung từ response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại sau.';
    // Nếu token hết hạn 401
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      // localStorage.removeItem('token');
      // localStorage.removeItem('user');
    }
    return Promise.reject(new Error(message));
  }
);

export default api;
