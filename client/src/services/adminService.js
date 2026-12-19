import apiClient from './apiClient';

export const fetchAnalytics = () => apiClient.get('/admin/analytics');
export const updateIssueStatus = (id, status) => apiClient.put(`/admin/issues/${id}/status`, { status });
export const updateIssueDepartment = (id, department) => apiClient.put(`/admin/issues/${id}/department`, { department });

