import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/authService';
import { followService } from '../../api/followService';
import UserAvatar from '../../components/user/UserAvatar';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { toast } from '../../components/common/Toast';
import './ConnectionsPage.css';

export default function ConnectionsPage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const listType = location.pathname.endsWith('/following') ? 'following' : 'followers';

  const [profileUser, setProfileUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [mutualIds, setMutualIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConnections();
  }, [username, listType, currentUser?.userId]);

  async function loadConnections() {
    setLoading(true);

    try {
      const targetUser = await authService.getUserByUsername(username);
      setProfileUser(targetUser);

      const ids = listType === 'following'
        ? await followService.getFollowing(targetUser.userId)
        : await followService.getFollowers(targetUser.userId);

      const [resolvedUsers, mutual] = await Promise.all([
        ids.length ? authService.getUsersByIds(ids) : Promise.resolve([]),
        currentUser && currentUser.userId !== targetUser.userId
          ? followService.getMutualFollows(currentUser.userId, targetUser.userId)
          : Promise.resolve([]),
      ]);

      setUsers(resolvedUsers.filter(Boolean));
      setMutualIds(mutual);
    } catch (error) {
      toast(error.message || 'Unable to load connections right now', 'error');
      navigate(`/profile/${username}`);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <Loader size="lg" />;
  }

  if (!profileUser) {
    return null;
  }

  const title = listType === 'following' ? 'Following' : 'Followers';
  const isOwnProfile = currentUser?.userId === profileUser.userId;
  const mutualSet = new Set(mutualIds);

  return (
    <div className="connections-page animate-fade-in-up">
      <div className="connections-header glass-strong">
        <button type="button" className="connections-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>

        <div>
          <p className="connections-eyebrow">@{profileUser.username}</p>
          <h1>{title}</h1>
          <p className="connections-subtitle">
            {isOwnProfile ? `People in your ${title.toLowerCase()} list.` : `${profileUser.fullName}'s ${title.toLowerCase()} list.`}
          </p>
        </div>
      </div>

      {users.length > 0 ? (
        <div className="connections-list">
          {users.map(connection => (
            <article key={connection.userId} className="connection-card glass">
              <div className="connection-main">
                <UserAvatar user={connection} size="lg" />
                <div className="connection-copy">
                  <div className="connection-heading">
                    <h2>{connection.fullName}</h2>
                    {mutualSet.has(connection.userId) && !isOwnProfile && (
                      <span className="connection-badge">Mutual</span>
                    )}
                  </div>
                  <p className="connection-handle">@{connection.username}</p>
                  <p className="connection-bio">{connection.bio || 'No bio added yet.'}</p>
                </div>
              </div>

              <Button
                variant="secondary"
                onClick={() => navigate(`/profile/${connection.username}`)}
              >
                View Profile
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={`No ${title.toLowerCase()} yet`}
          message={
            listType === 'following'
              ? `${profileUser.fullName} is not following anyone yet.`
              : `${profileUser.fullName} does not have any followers yet.`
          }
        />
      )}

      <div className="connections-footer">
        <Link to={`/profile/${profileUser.username}`}>Back to profile</Link>
      </div>
    </div>
  );
}
