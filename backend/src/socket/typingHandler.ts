import { Server, Socket } from 'socket.io';
import { SOCKET_EVENTS } from '../config/socket';

export const handleTypingEvents = (_io: Server, socket: Socket, userId: string): void => {
  socket.on(SOCKET_EVENTS.TYPING_START, ({ conversationId }: { conversationId: string }) => {
    socket.to(conversationId).emit(SOCKET_EVENTS.USER_TYPING, { userId, conversationId });
  });

  socket.on(SOCKET_EVENTS.TYPING_STOP, ({ conversationId }: { conversationId: string }) => {
    socket.to(conversationId).emit(SOCKET_EVENTS.USER_STOP_TYPING, { userId, conversationId });
  });
};
