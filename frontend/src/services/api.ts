import axios from 'axios';
import { Hand, HandDetail, HandCreateForm, CommentCreateForm, HandFilters } from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Hand API calls
export const getHands = async (filters?: HandFilters) => {
  const response = await api.get<Hand[]>('/hands', { params: filters });
  return response.data;
};

export const getHand = async (id: number) => {
  const response = await api.get<HandDetail>(`/hands/${id}`);
  return response.data;
};

export const createHand = async (hand: HandCreateForm) => {
  const response = await api.post<Hand>('/hands', hand);
  return response.data;
};

export const updateHand = async (id: number, hand: Partial<HandCreateForm>) => {
  const response = await api.put<Hand>(`/hands/${id}`, hand);
  return response.data;
};

export const deleteHand = async (id: number) => {
  await api.delete(`/hands/${id}`);
};

// Comment API calls
export const getComments = async (handId: number) => {
  const response = await api.get<Comment[]>(`/hands/${handId}/comments`);
  return response.data;
};

export const createComment = async (handId: number, comment: CommentCreateForm) => {
  const response = await api.post<Comment>(`/hands/${handId}/comments`, comment);
  return response.data;
};

// Share API calls
export const createShareLink = async (handId: number) => {
  const response = await api.post<{ share_token: string }>(`/share/${handId}/share`);
  return response.data;
};

export const getSharedHand = async (shareToken: string) => {
  const response = await api.get<HandDetail>(`/share/${shareToken}`);
  return response.data;
};

export const getFlopTextures = async () => {
  const response = await api.get('/flop-textures');
  return response.data;
};

export const createFlopTexture = async (textureData: { name: string; description?: string | null }) => {
  const response = await api.post('/flop-textures', textureData);
  return response.data;
};

export const deleteFlopTexture = async (textureId: number) => {
  const response = await api.delete(`/flop-textures/${textureId}`);
  return response.data;
};

// Add these functions to your existing api.ts/api.js file

export const getUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const getUserStats = async () => {
  const response = await api.get('/admin/user-stats');
  return response.data;
};

export const getRecentHands = async () => {
  const response = await api.get('/admin/recent-hands');
  return response.data;
};

export const activateUser = async (userId: number) => {
  const response = await api.get(`/admin/activate-user/${userId}`);
  return response.data;
};

export const deactivateUser = async (userId: number) => {
  const response = await api.get(`/admin/deactivate-user/${userId}`);
  return response.data;
};

export default api