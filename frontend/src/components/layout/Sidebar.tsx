import React, { useState, useEffect } from 'react';
import { useAuth, useChat, useSocket } from '../../hooks';
import { Conversation, User } from '../../types';
import Avatar from '../common/Avatar';
import UserSearch from '../user/UserSearch';
import CreateGroupModal from '../groups/CreateGroupModal';
import { formatRelativeTime } from '../../utils/helpers';

interface SidebarProps {
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const { conversations, activeConversation, setActiveConversation, fetchConversations, createConversation } = useChat();
  const { onlineUsers } = useSocket();
  const [searchOpen, setSearchOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleSelectUser = async (selectedUser: User) => {
    setSearchOpen(false);
    try {
      const conv = await createConversation(selectedUser._id);
      setActiveConversation(conv);
    } catch {
      // Error handled in context
    }
  };

  const handleSelectConversation = (conv: Conversation) => {
    setActiveConversation(conv);
    onClose?.();
  };

  const getConversationName = (conv: Conversation): string => {
    if (conv.type === 'group' && conv.groupId) {
      return typeof conv.groupId === 'string' ? 'Group' : (conv.groupId as any).name || 'Group';
    }
    const other = conv.participants?.find(
      (p) => (typeof p === 'string' ? p : p._id) !== user?._id
    );
    if (!other || typeof other === 'string') return 'Unknown';
    return other.username;
  };

  const getConversationAvatar = (conv: Conversation): { src?: string; name: string } => {
    if (conv.type === 'group' && conv.groupId) {
      const g = typeof conv.groupId === 'string' ? null : (conv.groupId as any);
      return { src: g?.profilePicture, name: g?.name || 'Group' };
    }
    const other = conv.participants?.find(
      (p) => (typeof p === 'string' ? p : p._id) !== user?._id
    );
    if (!other || typeof other === 'string') return { name: 'Unknown' };
    return { src: other.profilePicture, name: other.username };
  };

  const isUserOnline = (conv: Conversation): boolean => {
    if (conv.type === 'group') return false;
    const other = conv.participants?.find(
      (p) => (typeof p === 'string' ? p : p._id) !== user?._id
    );
    if (!other || typeof other === 'string') return false;
    return onlineUsers.includes(other._id);
  };

  const getLastMessage = (conv: Conversation): string => {
    if (!conv.lastMessage) return 'No messages yet';
    const msg = conv.lastMessage;
    if (typeof msg === 'string') return '';
    if (msg.isDeleted) return 'Message deleted';
    if (msg.messageType !== 'text') return `📎 ${msg.messageType}`;
    return msg.content.length > 40 ? msg.content.slice(0, 40) + '...' : msg.content;
  };

  const getLastTime = (conv: Conversation): string => {
    if (!conv.lastMessage || typeof conv.lastMessage === 'string') return '';
    return formatRelativeTime(conv.lastMessage.createdAt);
  };

  const filtered = conversations.filter((c) =>
    getConversationName(c).toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar src={user?.profilePicture} name={user?.username || 'U'} size="md" isOnline />
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white text-sm">{user?.username}</h2>
              <p className="text-xs text-green-500">Online</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="New chat"
            >
              <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button
              onClick={() => setGroupModalOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="New group"
            >
              <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Logout"
            >
              <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search filter */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg border-0 focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white placeholder-gray-500"
          />
        </div>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 px-4">
            <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm text-center">No conversations yet.<br />Start a new chat!</p>
          </div>
        ) : (
          filtered.map((conv) => {
            const avatar = getConversationAvatar(conv);
            const isActive = activeConversation?._id === conv._id;
            return (
              <button
                key={conv._id}
                onClick={() => handleSelectConversation(conv)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors
                  ${isActive ? 'bg-primary-50 dark:bg-primary-900/20 border-r-2 border-primary-500' : ''}`}
              >
                <Avatar src={avatar.src} name={avatar.name} size="lg" isOnline={isUserOnline(conv)} />
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-sm font-medium truncate ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-900 dark:text-white'}`}>
                      {getConversationName(conv)}
                    </h3>
                    <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{getLastTime(conv)}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {getLastMessage(conv)}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Modals */}
      {searchOpen && (
        <UserSearch onSelect={handleSelectUser} onClose={() => setSearchOpen(false)} />
      )}
      {groupModalOpen && (
        <CreateGroupModal
          isOpen={groupModalOpen}
          onClose={() => setGroupModalOpen(false)}
        />
      )}
    </div>
  );
};

export default Sidebar;
