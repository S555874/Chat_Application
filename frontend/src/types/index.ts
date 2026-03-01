// ==============================
// User Types
// ==============================
export interface User {
  _id: string;
  username: string;
  email: string;
  profilePicture: string;
  bio: string;
  status: 'online' | 'offline' | 'away';
  lastSeen: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser extends User {
  token: string;
  refreshToken: string;
}

// ==============================
// Message Types
// ==============================
export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file';
export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface Message {
  _id: string;
  conversation: string;
  sender: User | string;
  content: string;
  messageType: MessageType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  replyTo?: Message | string;
  readBy: Array<{ user: string; readAt: string }>;
  status: MessageStatus;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==============================
// Conversation Types
// ==============================
export type ConversationType = 'private' | 'group';

export interface Conversation {
  _id: string;
  type: ConversationType;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  groupId?: Group | string;
  createdAt: string;
  updatedAt: string;
}

// ==============================
// Group Types
// ==============================
export type GroupRole = 'admin' | 'moderator' | 'member';

export interface GroupMember {
  user: User;
  role: GroupRole;
  joinedAt: string;
}

export interface Group {
  _id: string;
  name: string;
  description: string;
  profilePicture: string;
  conversation: Conversation | string;
  members: GroupMember[];
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

// ==============================
// API Response Types
// ==============================
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// ==============================
// Auth Types
// ==============================
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// ==============================
// Chat State Types
// ==============================
export interface ChatState {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  typingUsers: Record<string, string[]>; // conversationId -> userIds[]
  onlineUsers: string[];
}

// ==============================
// Socket Event Types (client-side)
// ==============================
export interface TypingEvent {
  userId: string;
  conversationId: string;
  username: string;
}

export interface OnlineStatusEvent {
  userId: string;
  status: 'online' | 'offline';
  lastSeen?: string;
}

// ==============================
// Theme Types
// ==============================
export type Theme = 'light' | 'dark' | 'system';

export interface ThemeState {
  theme: Theme;
  isDark: boolean;
}

// ==============================
// Notification Types
// ==============================
export interface NotificationSettings {
  sound: boolean;
  desktop: boolean;
  messagePreview: boolean;
}

// ==============================
// File Upload Types
// ==============================
export interface FileUpload {
  file: File;
  preview: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  url?: string;
}

export interface UploadResponse {
  url: string;
  publicId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
}
