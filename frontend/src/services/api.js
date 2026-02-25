import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080/api',
});

// Attach JWT token to every request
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

// Handle responses — only clear token + redirect on token-expiry 401s
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const message = error.response.data?.message || '';
            // Only log out if the token is truly expired or missing — not for other 401s
            if (
                message.includes('expired') ||
                message.includes('Full authentication is required')
            ) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
