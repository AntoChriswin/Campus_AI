import api from './auth.api';

export const getFeed = () => api.get('/media/feed');
export const createPost = (data: any) => api.post('/media/posts', data);
export const reactToPost = (postId: string) => api.post(`/media/posts/${postId}/react`);
export const addComment = (postId: string, content: string) => api.post(`/media/posts/${postId}/comments`, { content });

export const getMediaProfile = (userId: string) => api.get(`/media/profile/${userId}`);
export const toggleFollow = (userId: string) => api.post(`/media/profile/${userId}/follow`);

export const getMessages = (userId: string) => api.get(`/media/messages/${userId}`);
export const sendMessage = (data: { receiverId: string; content: string }) => api.post('/media/messages', data);
