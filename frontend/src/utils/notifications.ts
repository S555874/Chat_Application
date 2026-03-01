/**
 * Notification utility — handles desktop notifications and sound alerts.
 */

const NOTIFICATION_SOUND_URL = '/notification.mp3';

let audioElement: HTMLAudioElement | null = null;

/**
 * Play a notification sound.
 */
export const playNotificationSound = (): void => {
  try {
    if (!audioElement) {
      audioElement = new Audio(NOTIFICATION_SOUND_URL);
      audioElement.volume = 0.5;
    }
    audioElement.currentTime = 0;
    audioElement.play().catch(() => {
      // Autoplay blocked by browser — ignore
    });
  } catch {
    // Silently fail if audio not available
  }
};

/**
 * Request browser notification permission.
 */
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  if (Notification.permission !== 'denied') {
    return await Notification.requestPermission();
  }
  return Notification.permission;
};

/**
 * Show a desktop notification.
 */
export const showDesktopNotification = (
  title: string,
  options?: NotificationOptions & { onClick?: () => void }
): Notification | null => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return null;
  }
  // Don't show if tab is focused
  if (document.hasFocus()) {
    return null;
  }

  const notification = new Notification(title, {
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    ...options,
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
    options?.onClick?.();
  };

  // Auto-close after 5 seconds
  setTimeout(() => notification.close(), 5000);

  return notification;
};

/**
 * Get the current notification permission status.
 */
export const getNotificationPermission = (): NotificationPermission => {
  if (!('Notification' in window)) return 'denied';
  return Notification.permission;
};
