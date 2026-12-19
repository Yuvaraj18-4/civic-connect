import apiClient from './apiClient';

export const fetchIssues = (params) => apiClient.get('/issues', { params });
export const fetchIssueById = (id) => apiClient.get(`/issues/${id}`);
export const createIssue = (formData) =>
    apiClient.post('/issues', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
export const addIssueComment = (id, content) => apiClient.post(`/issues/${id}/comments`, { content });

