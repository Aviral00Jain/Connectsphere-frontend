import { NavLink, Link } from 'react-router-dom';
import { Home, Compass, Bell, User, Shield, CreditCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import UserAvatar from '../user/UserAvatar';
import './Sidebar.css';

export default function Sidebar() {
  const { user, isAdmin } = useAuth();
  const { unreadCount } = useNotifications();

  if (!user) return null;

  return (
    <div className="sidebar-container">
      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`} end>
          <div className="sidebar-icon-wrapper">
            <Home size={24} />
          </div>
          <span className="sidebar-label">Home</span>
        </NavLink>
        
        <NavLink to="/explore" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
          <div className="sidebar-icon-wrapper">
            <Compass size={24} />
          </div>
          <span className="sidebar-label">Explore</span>
        </NavLink>
        
        <NavLink to="/notifications" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
          <div className="sidebar-icon-wrapper">
            <Bell size={24} />
            {unreadCount > 0 && (
              <span className="sidebar-badge animate-pulse">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </div>
          <span className="sidebar-label">Notifications</span>
        </NavLink>
        
        <NavLink to="/profile" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
          <div className="sidebar-icon-wrapper">
            <User size={24} />
          </div>
          <span className="sidebar-label">Profile</span>
        </NavLink>

        <NavLink to="/payments" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
          <div className="sidebar-icon-wrapper">
            <CreditCard size={24} />
          </div>
          <span className="sidebar-label">Payments</span>
        </NavLink>

        {isAdmin && (
          <>
            <div className="sidebar-divider"></div>
            <NavLink to="/admin" className={({ isActive }) => `sidebar-item admin-item ${isActive ? 'active' : ''}`}>
              <div className="sidebar-icon-wrapper">
                <Shield size={24} />
              </div>
              <span className="sidebar-label">Admin Panel</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <Link to="/profile" className="sidebar-user-card">
          <UserAvatar user={user} size="sm" />
          <div className="user-card-info">
            <span className="user-card-name">{user.fullName}</span>
            <span className="user-card-handle">@{user.username}</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
