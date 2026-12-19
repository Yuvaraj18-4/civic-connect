import apiClient from './apiClient';

export const loginUser = (email, password) => apiClient.post('/auth/login', { email, password });
export const registerUser = (userData) => apiClient.post('/auth/register', userData);
export const fetchCurrentUser = () => apiClient.get('/auth/me');
export const updateUserProfile = (profileData) => apiClient.put('/auth/profile', profileData);
export const forgotPassword = (email) => apiClient.post('/auth/forgot-password', { email });
export const resetPassword = (token, newPassword) => apiClient.post('/auth/reset-password', { token, newPassword });

