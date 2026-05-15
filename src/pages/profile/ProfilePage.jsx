import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Settings, UserPlus, Check, Grid, Bookmark, Users, Flag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/authService';
import { followService } from '../../api/followService';
import { postService } from '../../api/postService';
import { reportService } from '../../api/reportService';
import { formatDate } from '../../utils/formatDate';
import UserAvatar from '../../components/user/UserAvatar';
import PostCard from '../../components/post/PostCard';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { toast } from '../../components/common/Toast';
import './ProfilePage.css';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ followers: 0, following: 0, posts: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [mutualConnections, setMutualConnections] = useState([]);
  const [activeTab, setActiveTab] = useState('POSTS');
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    loadProfile();
  }, [username, currentUser]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const targetUsername = username || currentUser?.username;
      if (!targetUsername) {
        navigate('/login');
        return;
      }

      const user = await authService.getUserByUsername(targetUsername);
      if (!user) {
        toast('User not found', 'error');
        navigate('/');
        return;
      }

      setProfileUser(user);

      const [followers, following, userPosts] = await Promise.all([
        followService.getFollowerCount(user.userId),
        followService.getFollowingCount(user.userId),
        postService.getPostsByUser(user.userId),
      ]);

      setStats({
        followers,
        following,
        posts: userPosts.length,
      });

      if (currentUser && currentUser.userId !== user.userId) {
        const [followingState, mutualIds] = await Promise.all([
          followService.isFollowing(currentUser.userId, user.userId),
          followService.getMutualFollows(currentUser.userId, user.userId),
        ]);

        setIsFollowing(followingState);
        setMutualConnections(await authService.getUsersByIds(mutualIds.slice(0, 3)));
      } else {
        setMutualConnections([]);
      }

      setPosts(userPosts);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser || !profileUser) return;

    if (isFollowing) {
      await followService.unfollowUser(currentUser.userId, profileUser.userId);
      setIsFollowing(false);
      setStats(prev => ({ ...prev, followers: prev.followers - 1 }));
    } else {
      await followService.followUser(currentUser.userId, profileUser.userId);
      setIsFollowing(true);
      setStats(prev => ({ ...prev, followers: prev.followers + 1 }));
    }
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p.postId !== postId));
    setStats(prev => ({ ...prev, posts: prev.posts - 1 }));
  };

  const handleReportUser = async () => {
    if (!currentUser || !profileUser) return;

    if (!reportReason.trim()) {
      toast('Please enter a reason for the report', 'error');
      return;
    }

    await reportService.createReport({
      reporterId: currentUser.userId,
      targetId: profileUser.userId,
      targetType: 'USER',
      reason: reportReason.trim(),
    });

    setReportReason('');
    setShowReportModal(false);
    toast('User report submitted', 'success');
  };

  if (loading || !profileUser) return <Loader size="lg" />;

  const isOwnProfile = currentUser?.userId === profileUser.userId;

  return (
    <div className="profile-page animate-fade-in-up">
      <div className="profile-header glass-strong">
        <div className="profile-cover gradient-bg"></div>
        <div className="profile-info-container">
          <div className="profile-avatar-wrapper">
            <UserAvatar user={profileUser} size="xxl" />
          </div>

          <div className="profile-actions">
            {isOwnProfile ? (
              <Button variant="secondary" icon={Settings} onClick={() => navigate('/settings')}>
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  variant={isFollowing ? 'secondary' : 'primary'}
                  icon={isFollowing ? Check : UserPlus}
                  onClick={handleFollow}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>
                <Button variant="ghost" icon={Flag} onClick={() => setShowReportModal(true)}>
                  Report
                </Button>
              </>
            )}
          </div>

          <div className="profile-details">
            <h1 className="profile-name">{profileUser.fullName}</h1>
            <p className="profile-handle">@{profileUser.username}</p>
            {profileUser.bio && <p className="profile-bio">{profileUser.bio}</p>}

            <div className="profile-meta">
              <span>Joined {formatDate(profileUser.createdAt).split('ago')[0].trim()} ago</span>
            </div>

            {!isOwnProfile && mutualConnections.length > 0 && (
              <div className="profile-mutuals">
                <Users size={16} />
                <span>
                  {mutualConnections.map(user => user.fullName).join(', ')}
                  {mutualConnections.length >= 3 ? ' and more' : ''} follow both of you
                </span>
              </div>
            )}

            <div className="profile-stats">
              <div className="stat-box">
                <span className="stat-value">{stats.posts}</span>
                <span className="stat-label">Posts</span>
              </div>
              <button
                type="button"
                className="stat-box stat-box-button"
                onClick={() => navigate(`/profile/${profileUser.username}/followers`)}
              >
                <span className="stat-value">{stats.followers}</span>
                <span className="stat-label">Followers</span>
              </button>
              <button
                type="button"
                className="stat-box stat-box-button"
                onClick={() => navigate(`/profile/${profileUser.username}/following`)}
              >
                <span className="stat-value">{stats.following}</span>
                <span className="stat-label">Following</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-tabs glass">
        <button
          className={`profile-tab ${activeTab === 'POSTS' ? 'active' : ''}`}
          onClick={() => setActiveTab('POSTS')}
        >
          <Grid size={18} /> Posts
        </button>
        {isOwnProfile && (
          <button
            className={`profile-tab ${activeTab === 'SAVED' ? 'active' : ''}`}
            onClick={() => setActiveTab('SAVED')}
          >
            <Bookmark size={18} /> Saved
          </button>
        )}
      </div>

      <div className="profile-content">
        {activeTab === 'POSTS' && (
          posts.length > 0 ? (
            <div className="profile-posts">
              {posts.map(post => (
                <PostCard
                  key={post.postId}
                  post={post}
                  onDelete={handlePostDeleted}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Grid}
              title="No posts yet"
              message={isOwnProfile ? "Create your first post to share with your friends." : "This user hasn't posted anything yet."}
            />
          )
        )}

        {activeTab === 'SAVED' && (
          <EmptyState
            icon={Bookmark}
            title="No saved posts"
            message="Posts you save will appear here. Only you can see what you've saved."
          />
        )}
      </div>

      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Report user">
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Tell us why this account should be reviewed by an administrator.
          </p>
          <textarea
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            placeholder="Impersonation, harassment, spam, or another issue"
            style={{ width: '100%', minHeight: 120 }}
          />
          <button className="btn btn-primary btn-md" onClick={handleReportUser}>
            Submit Report
          </button>
        </div>
      </Modal>
    </div>
  );
}
