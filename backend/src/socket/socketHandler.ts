import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { IUserPayload } from '../types';
import { SOCKET_EVENTS } from '../config/socket';
import { handleMessageEvents } from './messageHandler';
import { handleTypingEvents } from './typingHandler';

// Map of userId -> Set of socketIds (a user may have multiple tabs)
const onlineUsers = new Map<string, Set<string>>();

export const getOnlineUsers = () => onlineUsers;

export const initializeSocket = (server: HttpServer): Server => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ────────────────────────────────
  // Socket Authentication Middleware
  // ────────────────────────────────
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'fallback_secret'
      ) as IUserPayload;

      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));

      // Attach user data to socket
      (socket as Socket & { userId: string; username: string }).userId = decoded.id;
      (socket as Socket & { userId: string; username: string }).username = decoded.username;

      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  // ────────────────────────────────
  // Connection Handler
  // ────────────────────────────────
  io.on(SOCKET_EVENTS.CONNECTION, async (socket: Socket) => {
    const userId = (socket as Socket & { userId: string }).userId;
    const username = (socket as Socket & { userId: string; username: string }).username;

    console.info(`⚡ User connected: ${username} (${userId}) — socket ${socket.id}`);

    // Track online status
    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }
    onlineUsers.get(userId)!.add(socket.id);

    // Update user status in DB
    await User.findByIdAndUpdate(userId, { status: 'online' });

    // Broadcast online status to all other users
    socket.broadcast.emit(SOCKET_EVENTS.USER_ONLINE, { userId });

    // Send current online users list to the connecting client
    const onlineUserIds = Array.from(onlineUsers.keys());
    socket.emit('users:online', { users: onlineUserIds });

    // Join user's personal room (for targeted messages)
    socket.join(userId);

    // Register event handlers
    handleMessageEvents(io, socket, userId);
    handleTypingEvents(io, socket, userId);

    // ────────────────────────────────
    // Join / Leave conversation rooms
    // ────────────────────────────────
    socket.on(SOCKET_EVENTS.CONVERSATION_JOIN, ({ conversationId }: { conversationId: string }) => {
      socket.join(conversationId);
    });

    socket.on(SOCKET_EVENTS.CONVERSATION_LEAVE, ({ conversationId }: { conversationId: string }) => {
      socket.leave(conversationId);
    });

    // ────────────────────────────────
    // Disconnect
    // ────────────────────────────────
    socket.on(SOCKET_EVENTS.DISCONNECT, async () => {
      console.info(`💤 User disconnected: ${username} (${userId})`);

      const userSockets = onlineUsers.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(userId);
          await User.findByIdAndUpdate(userId, {
            status: 'offline',
            lastSeen: new Date(),
          });
          socket.broadcast.emit(SOCKET_EVENTS.USER_OFFLINE, {
            userId,
            lastSeen: new Date(),
          });
        }
      }
    });
  });

  return io;
};
