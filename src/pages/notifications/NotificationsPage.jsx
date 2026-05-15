import { Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationItem } from '../../components/notification/NotificationDropdown';
import EmptyState from '../../components/common/EmptyState';

export default function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllRead, deleteNotification } = useNotifications();

  return (
    <div className="feed-page">
      <div className="glass-strong" style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-5) var(--space-6)' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 'var(--text-2xl)' }}>Notifications</h1>
            <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--text-secondary)' }}>
              {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button className="mark-all-btn" onClick={markAllRead}>
              Mark all read
            </button>
          )}
        </div>

        {notifications.length ? (
          <div className="notif-list" style={{ maxHeight: 'unset' }}>
            {notifications.map(notification => (
              <div key={notification.notificationId} style={{ position: 'relative' }}>
                <NotificationItem
                  notification={notification}
                  onClick={markAsRead}
                />
                <button
                  className="comment-action-btn"
                  style={{ position: 'absolute', top: 'var(--space-3)', right: 'var(--space-3)' }}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    deleteNotification(notification.notificationId);
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            message="Likes, replies, follows, and mentions will show up here."
          />
        )}
      </div>
    </div>
  );
}
