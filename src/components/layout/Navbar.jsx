import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, Settings, LogOut, CreditCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import NotificationDropdown from '../notification/NotificationDropdown';
import UserAvatar from '../user/UserAvatar';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const userMenuRef = useRef(null);
  const notifMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const nextQuery = searchQuery.trim();
      if (nextQuery.startsWith('#')) {
        navigate(`/hashtag/${encodeURIComponent(nextQuery.slice(1))}`);
      } else {
        navigate(`/search?q=${encodeURIComponent(nextQuery)}`);
      }
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar glass">
      <div className="navbar-content">
        <div className="navbar-left">
          <Link to="/" className="navbar-logo">
            <div className="logo-circle gradient-bg"></div>
            <span className="logo-text">ConnectSphere</span>
          </Link>
        </div>

        <div className="navbar-center">
          <form className="navbar-search" onSubmit={handleSearch}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search posts, people, or #hashtags"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </div>

        <div className="navbar-right">
          {user ? (
            <>
              <div className="navbar-action" ref={notifMenuRef}>
                <button 
                  className={`action-btn ${showNotifications ? 'active' : ''}`}
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setShowUserMenu(false);
                  }}
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="badge animate-pulse">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </button>
                {showNotifications && (
                  <div className="dropdown-menu notif-dropdown animate-scale-in">
                    <NotificationDropdown onClose={() => setShowNotifications(false)} />
                  </div>
                )}
              </div>

              <div className="navbar-user" ref={userMenuRef}>
                <button 
                  className="user-btn"
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifications(false);
                  }}
                >
                  <UserAvatar user={user} size="sm" />
                </button>
                
                {showUserMenu && (
                  <div className="dropdown-menu user-dropdown animate-scale-in">
                    <div className="dropdown-header">
                      <span className="user-name">{user.fullName}</span>
                      <span className="user-handle">@{user.username}</span>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                      <User size={16} /> Profile
                    </Link>
                    <Link to="/settings" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                      <Settings size={16} /> Settings
                    </Link>
                    <Link to="/payments" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                      <CreditCard size={16} /> Payments
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <LogOut size={16} /> Log Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Link to="/login" className="dropdown-item">
                Log In
              </Link>
              <Link to="/register" className="dropdown-item">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
