import apiClient from './apiClient';

export const fetchTopics = () => apiClient.get('/forum/topics');
export const createTopic = (topicData) => apiClient.post('/forum/topics', topicData);
export const fetchTopicById = (id) => apiClient.get(`/forum/topics/${id}`);
export const upvoteTopic = (id) => apiClient.post(`/forum/topics/${id}/upvote`);
export const addTopicComment = (id, content) => apiClient.post(`/forum/topics/${id}/comments`, { content });

