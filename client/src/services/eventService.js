import apiClient from './apiClient';

export const fetchEvents = (params) => apiClient.get('/events', { params });
export const createEvent = (eventData) => apiClient.post('/events', eventData);
export const markEventInterested = (eventId) => apiClient.post(`/events/${eventId}/interested`);

