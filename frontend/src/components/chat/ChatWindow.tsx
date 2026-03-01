import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth, useChat, useSocket } from '../../hooks';
import { PaginationInfo, User } from '../../types';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import ChatHeader from './ChatHeader';
import MessageSearch from './MessageSearch';
import Loading from '../common/Loading';
import { playNotificationSound, showDesktopNotification } from '../../utils/notifications';

const ChatWindow: React.FC = () => {
  const { user } = useAuth();
  const { activeConversation, messages, fetchMessages, addMessage, updateMessage, removeMessage, typingUsers } = useChat();
  const { socket } = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);

  // Load messages for active conversation
  useEffect(() => {
    if (!activeConversation) return;
    setLoading(true);
    fetchMessages(activeConversation._id, 1).then((p) => {
      if (p) setPagination(p);
      setLoading(false);
    });

    // Join conversation room
    socket?.emit('conversation:join', { conversationId: activeConversation._id });
    return () => {
      socket?.emit('conversation:leave', { conversationId: activeConversation._id });
    };
  }, [activeConversation, fetchMessages, socket]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Listen for real-time events
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: any) => {
      addMessage(message);
      // Play sound + desktop notification for messages from others
      const senderId = typeof message.sender === 'string' ? message.sender : message.sender?._id;
      if (senderId !== user?._id) {
        playNotificationSound();
        const senderName = typeof message.sender === 'string' ? 'Someone' : message.sender?.username || 'Someone';
        showDesktopNotification(`New message from ${senderName}`, {
          body: message.content || 'Sent an attachment',
        });
      }
    };

    const handleEditMessage = (data: any) => {
      updateMessage(data.messageId, { content: data.content, isEdited: true });
    };

    const handleDeleteMessage = (data: any) => {
      removeMessage(data.messageId);
    };

    socket.on('message:receive', handleNewMessage);
    socket.on('message:edited', handleEditMessage);
    socket.on('message:deleted', handleDeleteMessage);

    return () => {
      socket.off('message:receive', handleNewMessage);
      socket.off('message:edited', handleEditMessage);
      socket.off('message:deleted', handleDeleteMessage);
    };
  }, [socket, addMessage, updateMessage, removeMessage]);

  // Load more messages on scroll to top
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container || !activeConversation || !pagination) return;

    if (container.scrollTop < 100 && pagination.page < pagination.pages) {
      const prevHeight = container.scrollHeight;
      fetchMessages(activeConversation._id, pagination.page + 1).then((p) => {
        if (p) {
          setPagination(p);
          // Maintain scroll position
          requestAnimationFrame(() => {
            container.scrollTop = container.scrollHeight - prevHeight;
          });
        }
      });
    }
  }, [activeConversation, pagination, fetchMessages]);

  if (!activeConversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center text-gray-400">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <h3 className="text-lg font-medium mb-1">Select a conversation</h3>
          <p className="text-sm">Choose from your existing conversations or start a new one</p>
        </div>
      </div>
    );
  }

  const conversationTyping = typingUsers[activeConversation._id] || [];

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 min-h-0 relative">
      <ChatHeader conversation={activeConversation} onSearchToggle={() => setShowSearch(true)} />

      {/* Message search overlay */}
      {showSearch && (
        <MessageSearch
          conversationId={activeConversation._id}
          onClose={() => setShowSearch(false)}
        />
      )}

      {/* Messages */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
      >
        {loading ? (
          <Loading text="Loading messages..." />
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p className="text-sm">No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isOwn = (typeof msg.sender === 'string' ? msg.sender : msg.sender._id) === user?._id;
            const showAvatar =
              idx === 0 ||
              ((typeof messages[idx - 1].sender === 'string'
                ? messages[idx - 1].sender
                : (messages[idx - 1].sender as User)._id) !==
              (typeof msg.sender === 'string' ? msg.sender : (msg.sender as User)._id));
            return (
              <MessageBubble
                key={msg._id}
                message={msg}
                isOwn={isOwn}
                showAvatar={showAvatar}
              />
            );
          })
        )}

        {conversationTyping.length > 0 && <TypingIndicator userIds={conversationTyping} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <MessageInput conversationId={activeConversation._id} />
    </div>
  );
};

export default ChatWindow;
