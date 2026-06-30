import apiClient from './api-client';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt?: string;
}

export interface Conversation {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ConversationDetail extends Conversation {
  messages: Message[];
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
  }) => apiClient.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<{ message: string; user: User }>('/auth/login', data),

  logout: () => apiClient.post('/auth/logout'),

  refresh: () => apiClient.post('/auth/refresh'),

  getMe: () => apiClient.get<User>('/auth/me'),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.post('/auth/change-password', data),
};

// ─── Users ─────────────────────────────────────────────────────────────────

export const usersApi = {
  getProfile: () => apiClient.get<User>('/users/profile'),

  updateProfile: (data: { firstName?: string; lastName?: string }) =>
    apiClient.patch<User>('/users/profile', data),

  listAll: () => apiClient.get<User[]>('/users'),

  deleteUser: (id: string) => apiClient.delete(`/users/${id}`),
};

// ─── Chatbot ───────────────────────────────────────────────────────────────

export const chatApi = {
  sendMessage: (data: { message: string; conversationId?: string }) =>
    apiClient.post<{
      conversationId: string;
      reply: string;
      title: string;
    }>('/chatbot/chat', data),

  createConversation: (data?: { title?: string }) =>
    apiClient.post<Conversation>('/chatbot/conversations', data || {}),

  getConversations: () =>
    apiClient.get<Conversation[]>('/chatbot/conversations'),

  getConversation: (id: string) =>
    apiClient.get<ConversationDetail>(`/chatbot/conversations/${id}`),

  deleteConversation: (id: string) =>
    apiClient.delete(`/chatbot/conversations/${id}`),
};
