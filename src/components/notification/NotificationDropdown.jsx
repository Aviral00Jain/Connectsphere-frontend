import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, UserPlus, AtSign, Check, CheckCircle2, Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { authService } from '../../api/authService';
import { formatDate } from '../../utils/formatDate';
import UserAvatar from '../user/UserAvatar';
import './NotificationDropdown.css';

const ICONS = {
  LIKE: Heart,
  COMMENT: MessageCircle,
  REPLY: MessageCircle,
  FOLLOW: UserPlus,
  MENTION: AtSign,
  SYSTEM: CheckCircle2,
};

const ICON_COLORS = {
  LIKE: 'var(--danger-500)',
  COMMENT: 'var(--primary-400)',
  REPLY: 'var(--primary-500)',
  FOLLOW: 'var(--success-500)',
  MENTION: 'var(--warning-500)',
  SYSTEM: 'var(--primary-500)',
};

export function NotificationItem({ notification, onClick }) {
  const { actorId, type, message, createdAt, isRead } = notification;
  const [actor, setActor] = useState(null);
  const Icon = ICONS[type] || CheckCircle2;

  useEffect(() => {
    let isMounted = true;

    async function loadActor() {
      if (type === 'SYSTEM' || !actorId) {
        setActor(null);
        return;
      }

      const user = await authService.getUserById(actorId);
      if (isMounted) setActor(user);
    }

    loadActor();
    return () => {
      isMounted = false;
    };
  }, [actorId, type]);
  
  let linkTo = notification.deepLinkUrl || '#';
  if (!notification.deepLinkUrl) {
    if (type === 'FOLLOW') linkTo = `/profile/${actor?.username}`;
    else if (['LIKE', 'COMMENT', 'REPLY', 'MENTION'].includes(type)) linkTo = `/post/${notification.targetId}`;
  }

  return (
    <Link 
      to={linkTo} 
      className={`notif-item ${!isRead ? 'unread' : ''}`}
      onClick={() => onClick(notification.notificationId)}
    >
      <div className="notif-avatar-wrapper">
        {actor ? (
          <UserAvatar user={actor} size="md" />
        ) : (
          <div className="notif-system-avatar">
            <Icon size={20} />
          </div>
        )}
        <div className="notif-type-icon" style={{ backgroundColor: ICON_COLORS[type] }}>
          <Icon size={12} color="white" />
        </div>
      </div>
      <div className="notif-content">
        <p className="notif-text">
          {actor && <span className="notif-actor">{actor.fullName} </span>}
          {message.replace(actor?.fullName || '', '').trim()}
        </p>
        <span className="notif-time">{formatDate(createdAt)}</span>
      </div>
      {!isRead && <div className="notif-unread-dot" />}
    </Link>
  );
}

export default function NotificationDropdown({ onClose }) {
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  return (
    <>
      <div className="dropdown-header">
        <div className="notif-header-top">
          <h3>Notifications</h3>
          {unreadCount > 0 && (
            <button className="mark-all-btn" onClick={markAllRead}>
              <Check size={14} /> Mark all read
            </button>
          )}
        </div>
      </div>
      <div className="dropdown-divider" style={{ margin: 0 }}></div>
      <div className="notif-list">
        {notifications.length === 0 ? (
          <div className="notif-empty">
            <Bell size={32} />
            <p>No notifications yet</p>
          </div>
        ) : (
          notifications.slice(0, 5).map(n => (
            <NotificationItem 
              key={n.notificationId} 
              notification={n} 
              onClick={(id) => {
                markAsRead(id);
                if (onClose) onClose();
              }} 
            />
          ))
        )}
      </div>
      <div className="dropdown-divider" style={{ margin: 0 }}></div>
      <Link to="/notifications" className="notif-view-all" onClick={onClose}>
        View all notifications
      </Link>
    </>
  );
}
