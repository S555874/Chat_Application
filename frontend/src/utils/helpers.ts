import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns';

/**
 * Format a date string into a human-friendly chat timestamp.
 * - "just now" / "2 min ago" for recent
 * - "12:30 PM" for today
 * - "Yesterday 12:30 PM"
 * - "Jan 15, 2026 12:30 PM" for older
 */
export const formatMessageTime = (dateString: string): string => {
  const date = parseISO(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;

  if (isToday(date)) {
    return format(date, 'h:mm a');
  }

  if (isYesterday(date)) {
    return `Yesterday ${format(date, 'h:mm a')}`;
  }

  return format(date, 'MMM d, yyyy h:mm a');
};

/**
 * Format for conversation list (last message time)
 */
export const formatConversationTime = (dateString: string): string => {
  const date = parseISO(dateString);

  if (isToday(date)) return format(date, 'h:mm a');
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MM/dd/yyyy');
};

/**
 * Relative "last seen" time
 */
export const formatLastSeen = (dateString: string): string => {
  const date = parseISO(dateString);
  return `Last seen ${formatDistanceToNow(date, { addSuffix: true })}`;
};

/**
 * Short time format for message bubbles
 */
export const formatTime = (dateString: string): string => {
  const date = parseISO(dateString);
  return format(date, 'h:mm a');
};

/**
 * Relative time for sidebar conversations
 */
export const formatRelativeTime = (dateString: string): string => {
  const date = parseISO(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
};

/**
 * Truncate text to a max length
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

/**
 * Get user initials from a name (for avatar fallback)
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Format file size in human-readable form
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/**
 * Debounce utility
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Check whether a file type is an image
 */
export const isImageFile = (type: string): boolean => {
  return type.startsWith('image/');
};

/**
 * Check whether a file type is a video
 */
export const isVideoFile = (type: string): boolean => {
  return type.startsWith('video/');
};

/**
 * Check whether a file type is audio
 */
export const isAudioFile = (type: string): boolean => {
  return type.startsWith('audio/');
};

/**
 * Generate a deterministic colour from a user ID (for avatar backgrounds)
 */
export const getUserColor = (userId: string): string => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#BB8FCE', '#85C1E9', '#F0B27A', '#82E0AA',
  ];
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};
