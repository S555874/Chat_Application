import React, { useState } from 'react';
import { Message } from '../../types';
import Avatar from '../common/Avatar';
import LinkifiedText from '../common/LinkifiedText';
import { formatTime } from '../../utils/helpers';
import { useSocket } from '../../hooks';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn, showAvatar }) => {
  const { socket } = useSocket();
  const [showActions, setShowActions] = useState(false);

  const sender = typeof message.sender === 'string' ? null : message.sender;
  const senderName = sender?.username || 'Unknown';

  const handleEdit = () => {
    const newContent = prompt('Edit message:', message.content);
    if (newContent && newContent !== message.content) {
      socket?.emit('message:edit', { messageId: message._id, content: newContent });
    }
    setShowActions(false);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this message?')) {
      socket?.emit('message:delete', { messageId: message._id });
    }
    setShowActions(false);
  };

  if (message.isDeleted) {
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
        <div className="px-4 py-2 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 text-sm italic">
          This message was deleted
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (message.messageType) {
      case 'image':
        return (
          <div>
            <img
              src={message.fileUrl}
              alt="Shared image"
              className="max-w-xs rounded-lg cursor-pointer hover:opacity-90"
              onClick={() => window.open(message.fileUrl, '_blank')}
            />
            {message.content && (
              <p className="mt-1 text-sm">{message.content}</p>
            )}
          </div>
        );
      case 'file':
      case 'video':
      case 'audio':
        return (
          <div className="flex items-center gap-2">
            <svg className="w-8 h-8 text-current opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <div>
              <p className="text-sm font-medium">{message.fileName || 'File'}</p>
              {message.fileSize && (
                <p className="text-xs opacity-70">{(message.fileSize / 1024).toFixed(1)} KB</p>
              )}
            </div>
            <a
              href={message.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 p-1 rounded hover:bg-black/10"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </a>
          </div>
        );
      default:
        return (
          <p className="text-sm whitespace-pre-wrap break-words">
            <LinkifiedText text={message.content} />
          </p>
        );
    }
  };

  return (
    <div
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1 group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : ''}`}>
        {/* Avatar */}
        {!isOwn && showAvatar ? (
          <Avatar src={sender?.profilePicture} name={senderName} size="sm" />
        ) : !isOwn ? (
          <div className="w-8" />
        ) : null}

        <div>
          {/* Sender name for groups */}
          {!isOwn && showAvatar && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 ml-1">{senderName}</p>
          )}

          <div className="relative">
            <div
              className={`px-4 py-2 rounded-2xl ${
                isOwn
                  ? 'bg-primary-500 text-white rounded-br-md'
                  : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md shadow-sm'
              }`}
            >
              {renderContent()}
              <div className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-end' : ''}`}>
                <span className={`text-[10px] ${isOwn ? 'text-white/70' : 'text-gray-400'}`}>
                  {formatTime(message.createdAt)}
                </span>
                {message.isEdited && (
                  <span className={`text-[10px] ${isOwn ? 'text-white/70' : 'text-gray-400'}`}>
                    (edited)
                  </span>
                )}
                {isOwn && (
                  <span className="text-[10px] text-white/70">
                    {message.status === 'read' ? '✓✓' : message.status === 'delivered' ? '✓✓' : '✓'}
                  </span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            {isOwn && showActions && (
              <div className="absolute -top-8 right-0 flex items-center gap-1 bg-white dark:bg-gray-700 rounded-lg shadow-lg p-1">
                <button
                  onClick={handleEdit}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
                  title="Edit"
                >
                  <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
                  title="Delete"
                >
                  <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
