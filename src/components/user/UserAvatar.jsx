import { getInitials } from '../../utils/formatDate';
import './UserAvatar.css';

export default function UserAvatar({ user, size = 'md', hasStory = false, isStoryActive = false, onClick }) {
  if (!user) return null;

  const handleContainerClick = (e) => {
    if (onClick) {
      e.preventDefault();
      onClick(e);
    }
  };

  return (
    <div 
      className={`avatar-container avatar-${size} ${hasStory ? 'has-story' : ''} ${isStoryActive ? 'story-active' : ''}`}
      onClick={handleContainerClick}
    >
      {user.profilePicUrl ? (
        <img src={user.profilePicUrl} alt={user.fullName} className="avatar-img" />
      ) : (
        <div className="avatar-fallback">
          {getInitials(user.fullName)}
        </div>
      )}
    </div>
  );
}
