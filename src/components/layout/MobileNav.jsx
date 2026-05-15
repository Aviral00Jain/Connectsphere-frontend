import { NavLink } from 'react-router-dom';
import { Home, Compass, PlusSquare, Bell, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import './MobileNav.css';

export default function MobileNav() {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  if (!user) return null;

  return (
    <nav className="mobile-nav glass-strong">
      <NavLink to="/" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`} end>
        <Home size={24} />
      </NavLink>
      
      <NavLink to="/explore" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <Compass size={24} />
      </NavLink>
      
      <NavLink to="/post/create" className="mobile-nav-item mobile-nav-create">
        <div className="create-btn-inner gradient-bg">
          <PlusSquare size={24} color="white" />
        </div>
      </NavLink>
      
      <NavLink to="/notifications" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <div className="mobile-nav-icon-wrapper">
          <Bell size={24} />
          {unreadCount > 0 && (
            <span className="mobile-nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </div>
      </NavLink>
      
      <NavLink to="/profile" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
        <User size={24} />
      </NavLink>
    </nav>
  );
}
