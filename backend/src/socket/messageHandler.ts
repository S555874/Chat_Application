import { Server, Socket } from 'socket.io';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import { SOCKET_EVENTS } from '../config/socket';

export const handleMessageEvents = (io: Server, socket: Socket, userId: string): void => {
  // ───── Send Message ─────
  socket.on(
    SOCKET_EVENTS.MESSAGE_SEND,
    async (data: {
      conversationId: string;
      content: string;
      messageType?: string;
      replyTo?: string;
      fileUrl?: string;
      fileName?: string;
      fileSize?: number;
    }) => {
      try {
        const message = await Message.create({
          conversation: data.conversationId,
          sender: userId,
          content: data.content,
          messageType: data.messageType || 'text',
          replyTo: data.replyTo,
          fileUrl: data.fileUrl,
          fileName: data.fileName,
          fileSize: data.fileSize,
          readBy: [{ user: userId, readAt: new Date() }],
        });

        // Populate sender info
        const populated = await message.populate('sender', 'username profilePicture');
        if (data.replyTo) {
          await populated.populate('replyTo');
        }

        // Update conversation lastMessage and bump unreadCount for other participants
        const conversation = await Conversation.findById(data.conversationId);
        if (conversation) {
          conversation.lastMessage = message._id;
          conversation.participants.forEach((participantId) => {
            const pid = participantId.toString();
            if (pid !== userId) {
              const current = conversation.unreadCount.get(pid) || 0;
              conversation.unreadCount.set(pid, current + 1);
            }
          });
          await conversation.save();
        }

        // Emit to all users in the conversation room
        io.to(data.conversationId).emit(SOCKET_EVENTS.MESSAGE_RECEIVE, populated);

        // Also emit to each participant's personal room (for notification badges)
        if (conversation) {
          conversation.participants.forEach((participantId) => {
            const pid = participantId.toString();
            if (pid !== userId) {
              io.to(pid).emit(SOCKET_EVENTS.NOTIFICATION_NEW, {
                type: 'message',
                message: `New message from ${(populated.sender as { username: string }).username}`,
                data: { conversationId: data.conversationId, messageId: message._id },
              });
            }
          });
        }
      } catch (error) {
        socket.emit(SOCKET_EVENTS.ERROR, { message: 'Failed to send message' });
        console.error('Socket message:send error:', error);
      }
    }
  );

  // ───── Mark Message as Read ─────
  socket.on(
    SOCKET_EVENTS.MESSAGE_READ,
    async (data: { messageId: string; conversationId: string }) => {
      try {
        const message = await Message.findById(data.messageId);
        if (!message) return;

        const alreadyRead = message.readBy.some((r) => r.user.toString() === userId);
        if (!alreadyRead) {
          message.readBy.push({ user: userId as unknown as import('mongoose').Types.ObjectId, readAt: new Date() });
          message.status = 'read';
          await message.save();
        }

        // Reset unread count for this user in conversation
        await Conversation.findByIdAndUpdate(data.conversationId, {
          [`unreadCount.${userId}`]: 0,
        });

        io.to(data.conversationId).emit(SOCKET_EVENTS.MESSAGE_READ, {
          messageId: data.messageId,
          userId,
          readAt: new Date(),
        });
      } catch (error) {
        console.error('Socket message:read error:', error);
      }
    }
  );

  // ───── Edit Message ─────
  socket.on(SOCKET_EVENTS.MESSAGE_EDIT, async (data: { messageId: string; content: string }) => {
    try {
      const message = await Message.findById(data.messageId);
      if (!message || message.sender.toString() !== userId) return;

      message.content = data.content;
      message.isEdited = true;
      await message.save();

      io.to(message.conversation.toString()).emit(SOCKET_EVENTS.MESSAGE_EDITED, {
        messageId: data.messageId,
        content: data.content,
      });
    } catch (error) {
      console.error('Socket message:edit error:', error);
    }
  });

  // ───── Delete Message ─────
  socket.on(SOCKET_EVENTS.MESSAGE_DELETE, async (data: { messageId: string }) => {
    try {
      const message = await Message.findById(data.messageId);
      if (!message || message.sender.toString() !== userId) return;

      message.isDeleted = true;
      message.content = 'This message was deleted';
      await message.save();

      io.to(message.conversation.toString()).emit(SOCKET_EVENTS.MESSAGE_DELETED, {
        messageId: data.messageId,
      });
    } catch (error) {
      console.error('Socket message:delete error:', error);
    }
  });
};
