import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationService } from '../api/notificationService';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(() => {
    async function loadNotifications() {
      if (!user) {
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      const notifs = await notificationService.getByRecipient(user.userId);
      setNotifications(notifs);
      setUnreadCount(await notificationService.getUnreadCount(user.userId));
    }

    loadNotifications();
  }, [user]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [refresh]);

  const markAsRead = useCallback(async (notificationId) => {
    await notificationService.markAsRead(notificationId);
    refresh();
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    if (!user) return;
    await notificationService.markAllRead(user.userId);
    refresh();
  }, [user, refresh]);

  const deleteNotification = useCallback(async (notificationId) => {
    await notificationService.deleteNotification(notificationId);
    refresh();
  }, [refresh]);

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllRead,
    deleteNotification,
    refresh,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
}

export default NotificationContext;
