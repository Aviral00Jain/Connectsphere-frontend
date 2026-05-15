import { useAuth } from '../../context/AuthContext';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import TrendingHashtags from '../search/TrendingHashtags';
import SuggestedUsers from '../user/SuggestedUsers';
import './Layout.css';

export default function Layout() {
  const { user } = useAuth();

  return (
    <div className="layout-app">
      <Navbar />
      <div className="layout-container">
        {user && (
          <aside className="layout-sidebar">
            <Sidebar />
          </aside>
        )}
        
        <main className="layout-main">
          <Outlet />
        </main>
        
        <aside className="layout-right">
          <div className="right-panel-content">
            <TrendingHashtags limit={5} />
            <SuggestedUsers limit={3} />
            <footer className="layout-footer">
              <p>&copy; {new Date().getFullYear()} ConnectSphere</p>
              <div className="footer-links">
                <a href="#">Privacy</a>
                <a href="#">Terms</a>
                <a href="#">Cookies</a>
              </div>
            </footer>
          </div>
        </aside>
      </div>
      
      {user && <MobileNav />}
    </div>
  );
}
