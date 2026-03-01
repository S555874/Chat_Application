import { Request, Response, NextFunction } from 'express';

// ==============================
// User Types
// ==============================
export interface IUser {
  _id: string;
  username: string;
  email: string;
  password: string;
  profilePicture: string;
  bio: string;
  status: 'online' | 'offline' | 'away';
  lastSeen: Date;
  isVerified: boolean;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserPayload {
  id: string;
  email: string;
  username: string;
}

// ==============================
// Message Types
// ==============================
export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file';
export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface IMessage {
  _id: string;
  conversation: string;
  sender: string | IUser;
  content: string;
  messageType: MessageType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  replyTo?: string | IMessage;
  readBy: Array<{ user: string; readAt: Date }>;
  status: MessageStatus;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==============================
// Conversation Types
// ==============================
export type ConversationType = 'private' | 'group';

export interface IConversation {
  _id: string;
  type: ConversationType;
  participants: string[] | IUser[];
  lastMessage?: string | IMessage;
  unreadCount: Map<string, number>;
  createdAt: Date;
  updatedAt: Date;
}

// ==============================
// Group Types
// ==============================
export type GroupRole = 'admin' | 'moderator' | 'member';

export interface IGroupMember {
  user: string | IUser;
  role: GroupRole;
  joinedAt: Date;
}

export interface IGroup {
  _id: string;
  name: string;
  description: string;
  profilePicture: string;
  conversation: string | IConversation;
  members: IGroupMember[];
  createdBy: string | IUser;
  createdAt: Date;
  updatedAt: Date;
}

// ==============================
// Socket Event Types
// ==============================
export interface ServerToClientEvents {
  'message:receive': (message: IMessage) => void;
  'message:delivered': (data: { messageId: string; userId: string }) => void;
  'message:read': (data: { messageId: string; userId: string; readAt: Date }) => void;
  'message:edited': (data: { messageId: string; content: string }) => void;
  'message:deleted': (data: { messageId: string }) => void;
  'user:online': (data: { userId: string }) => void;
  'user:offline': (data: { userId: string; lastSeen: Date }) => void;
  'user:typing': (data: { userId: string; conversationId: string }) => void;
  'user:stopTyping': (data: { userId: string; conversationId: string }) => void;
  'group:updated': (data: { groupId: string; updates: Partial<IGroup> }) => void;
  'group:memberAdded': (data: { groupId: string; member: IGroupMember }) => void;
  'group:memberRemoved': (data: { groupId: string; userId: string }) => void;
  'notification:new': (data: { type: string; message: string; data?: unknown }) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  'message:send': (data: {
    conversationId: string;
    content: string;
    messageType: MessageType;
    replyTo?: string;
    fileUrl?: string;
    fileName?: string;
    fileSize?: number;
  }) => void;
  'message:read': (data: { messageId: string; conversationId: string }) => void;
  'message:edit': (data: { messageId: string; content: string }) => void;
  'message:delete': (data: { messageId: string }) => void;
  'typing:start': (data: { conversationId: string }) => void;
  'typing:stop': (data: { conversationId: string }) => void;
  'conversation:join': (data: { conversationId: string }) => void;
  'conversation:leave': (data: { conversationId: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId: string;
  username: string;
  email: string;
}

// ==============================
// API Types
// ==============================
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface AuthenticatedRequest extends Request {
  user?: IUserPayload;
}

// ==============================
// Error Types
// ==============================
export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// ==============================
// Utility Types
// ==============================
export type AsyncHandler = (
  req: Request | AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => Promise<void>;
