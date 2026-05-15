import { apiFetch } from './httpClient';
import { mapNotification } from './mappers';

export const notificationService = {
  async createNotification({ recipientId, actorId, type, message, targetId, targetType, deepLinkUrl = null }) {
    if (recipientId === actorId) return null;

    const notification = await apiFetch('/notifications', {
      method: 'POST',
      body: {
        receiverId: recipientId,
        actorId,
        type,
        message,
        targetId,
        targetType,
        deepLinkUrl,
      },
    });

    return mapNotification(notification);
  },

  async getByRecipient(recipientId) {
    const notifications = await apiFetch(`/notifications/receiver/${recipientId}`);
    return notifications.map(mapNotification);
  },

  async getUnreadCount(recipientId) {
    const response = await apiFetch(`/notifications/receiver/${recipientId}/unread-count`);
    return response.unreadCount;
  },

  async markAsRead(notificationId) {
    const notification = await apiFetch(`/notifications/${notificationId}/read`, { method: 'PUT' });
    return mapNotification(notification);
  },

  async markAllRead(recipientId) {
    const notifications = await apiFetch(`/notifications/receiver/${recipientId}/read-all`, {
      method: 'PUT',
    });
    return notifications.map(mapNotification);
  },

  async deleteNotification(notificationId) {
    await apiFetch(`/notifications/${notificationId}`, { method: 'DELETE' });
    return true;
  },

  async sendBulkNotification({ receiverIds, type, message, targetId, targetType, actorId, deepLinkUrl = null }) {
    const notifications = await apiFetch('/notifications/bulk', {
      method: 'POST',
      body: {
        receiverIds,
        actorId,
        type,
        message,
        targetId,
        targetType,
        deepLinkUrl,
      },
    });
    return notifications.map(mapNotification);
  },

  async getAll() {
    return [];
  },
};
