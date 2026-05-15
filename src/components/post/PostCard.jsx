import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Share2, MoreHorizontal, Globe, Users, Lock, Trash2, Edit, Flag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/authService';
import { postService } from '../../api/postService';
import { reportService } from '../../api/reportService';
import { formatDate, highlightText } from '../../utils/formatDate';
import { toast } from '../common/Toast';
import UserAvatar from '../user/UserAvatar';
import ReactionBar from './ReactionBar';
import CommentSection from '../comment/CommentSection';
import Modal from '../common/Modal';
import './PostCard.css';

const VISIBILITY_ICONS = {
  PUBLIC: Globe,
  FOLLOWERS: Users,
  PRIVATE: Lock,
};

export default function PostCard({ post, onDelete, isDetailed = false }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(isDetailed);
  const [showMenu, setShowMenu] = useState(false);
  const [author, setAuthor] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  if (!post || post.isDeleted) return null;

  const isOwner = user?.userId === post.authorId;
  const VisibilityIcon = VISIBILITY_ICONS[post.visibility] || Globe;

  useEffect(() => {
    let isMounted = true;

    async function loadAuthor() {
      const data = await authService.getUserById(post.authorId);
      if (isMounted) setAuthor(data);
    }

    loadAuthor();
    return () => {
      isMounted = false;
    };
  }, [post.authorId]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      await postService.deletePost(post.postId);
      toast('Post deleted', 'success');
      if (onDelete) onDelete(post.postId);
    }
    setShowMenu(false);
  };

  const handleReport = async () => {
    if (!user) {
      toast('Please log in to report content', 'info');
      return;
    }

    if (!reportReason.trim()) {
      toast('Please enter a reason for the report', 'error');
      return;
    }

    await reportService.createReport({
      reporterId: user.userId,
      targetId: post.postId,
      targetType: 'POST',
      reason: reportReason.trim(),
    });

    setReportReason('');
    setShowReportModal(false);
    toast('Report submitted', 'success');
  };

  return (
    <>
      <div className="post-card glass-strong animate-fade-in-up">
        <div className="post-header">
          <Link to={`/profile/${author?.username || ''}`} className="post-author-info">
            <UserAvatar user={author} size="md" />
            <div className="post-meta">
              <span className="post-author-name">{author?.fullName || 'Unknown User'}</span>
              <div className="post-time-vis">
                <span className="post-time">{formatDate(post.createdAt)}</span>
                <span className="post-dot">•</span>
                <VisibilityIcon size={12} className="post-vis-icon" />
              </div>
            </div>
          </Link>

          <div className="post-menu-container">
            <button className="post-menu-btn" onClick={() => setShowMenu(!showMenu)}>
              <MoreHorizontal size={20} />
            </button>
            {showMenu && (
              <div className="post-dropdown animate-scale-in">
                {isOwner ? (
                  <>
                    <button className="dropdown-item" onClick={() => { setShowMenu(false); toast('Edit feature coming soon', 'info'); }}>
                      <Edit size={16} /> Edit Post
                    </button>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item text-danger" onClick={handleDelete}>
                      <Trash2 size={16} /> Delete
                    </button>
                  </>
                ) : (
                  <button className="dropdown-item" onClick={() => { setShowMenu(false); setShowReportModal(true); }}>
                    <Flag size={16} /> Report Post
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="post-content">
          <p
            className="post-text"
            dangerouslySetInnerHTML={{ __html: highlightText(post.content) }}
          />
        </div>

        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className={`post-media media-grid-${Math.min(post.mediaUrls.length, 4)}`}>
            {post.mediaUrls.map((url, i) => (
              <div key={i} className="media-item">
                {post.postType === 'VIDEO' ? (
                  <video src={url} controls />
                ) : (
                  <img src={url} alt={`Post attachment ${i + 1}`} loading="lazy" />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="post-actions">
          <ReactionBar
            targetId={post.postId}
            targetType="POST"
            initialCount={post.likesCount}
          />

          <button
            className={`action-btn ${showComments ? 'active' : ''}`}
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle size={20} />
            <span>{post.commentsCount || 0}</span>
          </button>

          <button className="action-btn" onClick={() => {
            navigator.clipboard.writeText(`${window.location.origin}/post/${post.postId}`);
            toast('Link copied to clipboard', 'success');
          }}>
            <Share2 size={20} />
            <span>{post.sharesCount || 0}</span>
          </button>
        </div>

        {showComments && (
          <div className="post-comments-section animate-fade-in">
            <CommentSection postId={post.postId} />
          </div>
        )}
      </div>

      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Report post">
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Tell us why this post should be reviewed by an administrator.
          </p>
          <textarea
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            placeholder="Spam, harassment, misleading content, or another issue"
            style={{ width: '100%', minHeight: 120 }}
          />
          <button className="btn btn-primary btn-md" onClick={handleReport}>
            Submit Report
          </button>
        </div>
      </Modal>
    </>
  );
}
