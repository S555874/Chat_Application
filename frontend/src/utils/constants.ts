/**
 * Constant values used across the frontend.
 */

// API endpoint paths
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
  },
  USERS: {
    SEARCH: '/users/search',
    PROFILE: '/users/profile',
    ONLINE: '/users/online',
  },
  CONVERSATIONS: {
    BASE: '/conversations',
    MESSAGES: (id: string) => `/conversations/${id}/messages`,
  },
  MESSAGES: {
    BASE: '/messages',
    EDIT: (id: string) => `/messages/${id}`,
    DELETE: (id: string) => `/messages/${id}`,
    READ: (id: string) => `/messages/${id}/read`,
  },
  GROUPS: {
    BASE: '/groups',
    DETAIL: (id: string) => `/groups/${id}`,
    MEMBERS: (id: string) => `/groups/${id}/members`,
    LEAVE: (id: string) => `/groups/${id}/leave`,
  },
  UPLOAD: '/upload',
} as const;

// Socket events
export const SOCKET_EVENTS = {
  // Client → Server
  MESSAGE_SEND: 'message:send',
  MESSAGE_READ: 'message:read',
  MESSAGE_EDIT: 'message:edit',
  MESSAGE_DELETE: 'message:delete',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  CONVERSATION_JOIN: 'conversation:join',
  CONVERSATION_LEAVE: 'conversation:leave',

  // Server → Client
  MESSAGE_RECEIVE: 'message:receive',
  MESSAGE_DELIVERED: 'message:delivered',
  MESSAGE_READ_ACK: 'message:read',
  MESSAGE_EDITED: 'message:edited',
  MESSAGE_DELETED: 'message:deleted',
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  USER_TYPING: 'user:typing',
  USER_STOP_TYPING: 'user:stopTyping',
  GROUP_UPDATED: 'group:updated',
  NOTIFICATION_NEW: 'notification:new',
} as const;

// File upload limits
export const FILE_CONFIG = {
  MAX_SIZE: Number(process.env.REACT_APP_MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/webm'],
  ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/wav'],
  ALLOWED_DOC_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
} as const;

// Pagination
export const PAGINATION = {
  MESSAGES_PER_PAGE: 30,
  CONVERSATIONS_PER_PAGE: 20,
  USERS_PER_PAGE: 20,
} as const;

// Typing indicator debounce
export const TYPING_DEBOUNCE_MS = 2000;

// App info
export const APP_NAME = process.env.REACT_APP_APP_NAME || 'ChatterBox';
