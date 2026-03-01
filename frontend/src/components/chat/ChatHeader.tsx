import React from 'react';
import { useAuth, useSocket, useChat } from '../../hooks';
import { Conversation } from '../../types';
import Avatar from '../common/Avatar';

interface ChatHeaderProps {
  conversation: Conversation;
  onSearchToggle?: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ conversation, onSearchToggle }) => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const { setActiveConversation } = useChat();

  const getInfo = () => {
    if (conversation.type === 'group' && conversation.groupId) {
      const g = typeof conversation.groupId === 'string' ? null : (conversation.groupId as any);
      return {
        name: g?.name || 'Group',
        subtitle: `${conversation.participants?.length || 0} members`,
        src: g?.profilePicture,
        isOnline: false,
      };
    }
    const other = conversation.participants?.find(
      (p) => (typeof p === 'string' ? p : p._id) !== user?._id
    );
    if (!other || typeof other === 'string') {
      return { name: 'Unknown', subtitle: 'offline', isOnline: false };
    }
    const online = onlineUsers.includes(other._id);
    return {
      name: other.username,
      subtitle: online ? 'Online' : 'Offline',
      src: other.profilePicture,
      isOnline: online,
    };
  };

  const info = getInfo();

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      {/* Back button (mobile) */}
      <button
        onClick={() => setActiveConversation(null)}
        className="lg:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
      >
        <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <Avatar src={info.src} name={info.name} size="md" isOnline={info.isOnline} />
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{info.name}</h3>
        <p className={`text-xs ${info.isOnline ? 'text-green-500' : 'text-gray-400'}`}>
          {info.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onSearchToggle}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title="Search messages"
        >
          <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
