import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, CornerDownRight, Flag, Pencil } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { authService } from '../../api/authService';
import { commentService } from '../../api/commentService';
import { notificationService } from '../../api/notificationService';
import { reportService } from '../../api/reportService';
import { formatDate } from '../../utils/formatDate';
import { toast } from '../common/Toast';
import UserAvatar from '../user/UserAvatar';
import CommentComposer from './CommentComposer';
import Modal from '../common/Modal';

export default function CommentItem({ comment, onDelete, isReply = false }) {
  const { user, isAdmin } = useAuth();
  const { refresh } = useNotifications();
  const [author, setAuthor] = useState(null);
  const [replies, setReplies] = useState([]);
  const [showReplyComposer, setShowReplyComposer] = useState(false);
  const [likesCount, setLikesCount] = useState(comment.likesCount);
  const [hasLiked, setHasLiked] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  useEffect(() => {
    let isMounted = true;

    async function loadCommentData() {
      const [commentAuthor, commentReplies] = await Promise.all([
        authService.getUserById(comment.authorId),
        isReply ? Promise.resolve([]) : commentService.getReplies(comment.commentId),
      ]);

      if (!isMounted) return;
      setAuthor(commentAuthor);
      if (!isReply) setReplies(commentReplies);
    }

    loadCommentData();
    return () => {
      isMounted = false;
    };
  }, [comment, isReply]);

  const handleLike = async () => {
    if (!user) return;

    if (hasLiked) {
      await commentService.unlikeComment(comment.commentId);
      setLikesCount(prev => Math.max(0, prev - 1));
      setHasLiked(false);
    } else {
      await commentService.likeComment(comment.commentId);
      setLikesCount(prev => prev + 1);
      setHasLiked(true);

      if (comment.authorId !== user.userId) {
        await notificationService.createNotification({
          recipientId: comment.authorId,
          actorId: user.userId,
          type: 'LIKE',
          message: `${user.fullName} liked your comment`,
          targetId: comment.postId,
          targetType: 'COMMENT',
        });
        refresh();
      }
    }
  };

  const handleReplyAdded = async (newReply) => {
    setReplies(prev => [...prev, newReply]);
    setShowReplyComposer(false);

    if (comment.authorId !== user.userId) {
      await notificationService.createNotification({
        recipientId: comment.authorId,
        actorId: user.userId,
        type: 'REPLY',
        message: `${user.fullName} replied to your comment`,
        targetId: comment.postId,
        targetType: 'COMMENT',
      });
      refresh();
    }
  };

  const handleReplyDeleted = (replyId) => {
    setReplies(prev => prev.filter(r => r.commentId !== replyId));
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this comment?')) {
      await commentService.deleteComment(comment.commentId);
      if (onDelete) onDelete(comment.commentId);
    }
  };

  const handleReport = async () => {
    if (!user) {
      toast('Please log in to report comments', 'info');
      return;
    }

    if (!reportReason.trim()) {
      toast('Please enter a reason for the report', 'error');
      return;
    }

    await reportService.createReport({
      reporterId: user.userId,
      targetId: comment.commentId,
      targetType: 'COMMENT',
      reason: reportReason.trim(),
    });

    setReportReason('');
    setShowReportModal(false);
    toast('Comment report submitted', 'success');
  };

  const handleEditSave = async () => {
    if (!editContent.trim()) {
      toast('Comment cannot be empty', 'error');
      return;
    }

    const updated = await commentService.updateComment(comment.commentId, editContent.trim());
    comment.content = updated.content;
    setEditContent(updated.content);
    setIsEditing(false);
    toast('Comment updated', 'success');
  };

  if (!author) return null;

  const isOwner = user?.userId === comment.authorId;
  const canDelete = isOwner || isAdmin;

  return (
    <div className="comment-thread animate-fade-in">
      <div className="comment-item">
        <div className="comment-avatar">
          <UserAvatar user={author} size="sm" />
        </div>
        <div style={{ flex: 1 }}>
          <div className="comment-body">
            <div className="comment-header">
              <Link to={`/profile/${author.username}`} className="comment-author">
                {author.fullName}
              </Link>
              <span className="comment-time">{formatDate(comment.createdAt)}</span>
            </div>
            {isEditing ? (
              <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
                <textarea
                  value={editContent}
                  onChange={(event) => setEditContent(event.target.value)}
                  style={{ width: '100%', minHeight: 90 }}
                />
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <button className="btn btn-primary btn-sm" onClick={handleEditSave}>Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setEditContent(comment.content); setIsEditing(false); }}>Cancel</button>
                </div>
              </div>
            ) : (
              <p className="comment-text">{comment.content}</p>
            )}
          </div>

          <div className="comment-actions">
            <button
              className={`comment-action-btn ${hasLiked ? 'active' : ''}`}
              onClick={handleLike}
            >
              <Heart size={14} fill={hasLiked ? 'currentColor' : 'none'} />
              {likesCount > 0 && likesCount} Like
            </button>

            {!isReply && (
              <button
                className="comment-action-btn"
                onClick={() => setShowReplyComposer(!showReplyComposer)}
              >
                <CornerDownRight size={14} /> Reply
              </button>
            )}

            {!isOwner && user && (
              <button className="comment-action-btn" onClick={() => setShowReportModal(true)}>
                <Flag size={14} /> Report
              </button>
            )}

            {isOwner && !isEditing && (
              <button className="comment-action-btn" onClick={() => setIsEditing(true)}>
                <Pencil size={14} /> Edit
              </button>
            )}

            {canDelete && (
              <button className="comment-action-btn text-danger" onClick={handleDelete}>
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {showReplyComposer && !isReply && (
        <div className="reply-composer animate-fade-in">
          <CommentComposer
            postId={comment.postId}
            parentCommentId={comment.commentId}
            onCommentAdded={handleReplyAdded}
            autoFocus
          />
        </div>
      )}

      {replies.length > 0 && !isReply && (
        <div className="comment-replies">
          {replies.map(reply => (
            <CommentItem
              key={reply.commentId}
              comment={reply}
              onDelete={handleReplyDeleted}
              isReply={true}
            />
          ))}
        </div>
      )}

      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Report comment">
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Tell us why this comment should be reviewed by an administrator.
          </p>
          <textarea
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            placeholder="Harassment, spam, hate speech, or another issue"
            style={{ width: '100%', minHeight: 120 }}
          />
          <button className="btn btn-primary btn-md" onClick={handleReport}>
            Submit Report
          </button>
        </div>
      </Modal>
    </div>
  );
}
