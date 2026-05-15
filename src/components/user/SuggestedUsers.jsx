import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { followService } from '../../api/followService';
import UserAvatar from './UserAvatar';
import Button from '../common/Button';
import './SuggestedUsers.css';

export default function SuggestedUsers({ limit = 3 }) {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [followingMap, setFollowingMap] = useState({});

  useEffect(() => {
    if (user) {
      async function loadSuggestions() {
        setSuggestions(await followService.getSuggestedUsers(user.userId, limit));
      }

      loadSuggestions();
    }
  }, [user, limit]);

  const handleFollow = async (targetId) => {
    if (!user) return;
    
    if (followingMap[targetId]) {
      await followService.unfollowUser(user.userId, targetId);
      setFollowingMap(prev => ({ ...prev, [targetId]: false }));
    } else {
      await followService.followUser(user.userId, targetId);
      setFollowingMap(prev => ({ ...prev, [targetId]: true }));
    }
  };

  if (!suggestions.length) return null;

  return (
    <div className="suggested-widget glass-strong">
      <div className="suggested-header">
        <h3>Suggested for you</h3>
        <Link to="/explore" className="suggested-view-all">See all</Link>
      </div>
      
      <div className="suggested-list">
        {suggestions.map(targetUser => (
          <div key={targetUser.userId} className="suggested-item">
            <Link to={`/profile/${targetUser.username}`} className="suggested-info">
              <UserAvatar user={targetUser} size="md" />
              <div className="suggested-details">
                <span className="suggested-name">{targetUser.fullName}</span>
                <span className="suggested-handle">@{targetUser.username}</span>
              </div>
            </Link>
            <Button
              variant={followingMap[targetUser.userId] ? 'secondary' : 'primary'}
              size="sm"
              icon={followingMap[targetUser.userId] ? Check : UserPlus}
              onClick={() => handleFollow(targetUser.userId)}
            >
              {followingMap[targetUser.userId] ? 'Following' : 'Follow'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
