import axios from 'axios';
import { STORAGE_KEYS } from '../config/constants';

const apiClient = axios.create({
    baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            const url = error.config?.url || '';
            const isAuthLogin = url.includes('/auth/login') || url.includes('/auth/register');
            if (!isAuthLogin) {
                localStorage.removeItem(STORAGE_KEYS.TOKEN);
                localStorage.removeItem(STORAGE_KEYS.USER);
                window.dispatchEvent(new Event('auth-logout'));
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;

