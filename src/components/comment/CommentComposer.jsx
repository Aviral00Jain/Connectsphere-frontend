import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { commentService } from '../../api/commentService';
import { authService } from '../../api/authService';
import { postService } from '../../api/postService';
import { notificationService } from '../../api/notificationService';
import { extractMentions } from '../../utils/formatDate';
import { toast } from '../common/Toast';
import UserAvatar from '../user/UserAvatar';

export default function CommentComposer({ postId, parentCommentId = null, onCommentAdded, autoFocus = false }) {
  const { user } = useAuth();
  const { refresh } = useNotifications();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!content.trim() || !user) return;

    setIsSubmitting(true);
    try {
      const newComment = await commentService.addComment({
        postId,
        authorId: user.userId,
        content: content.trim(),
        parentCommentId
      });
      
      await postService.incrementComments(postId);
      
      if (!parentCommentId) {
        const post = await postService.getPostById(postId);
        if (post && post.authorId !== user.userId) {
          await notificationService.createNotification({
            recipientId: post.authorId,
            actorId: user.userId,
            type: 'COMMENT',
            message: `${user.fullName} commented on your post`,
            targetId: postId,
            targetType: 'POST',
            deepLinkUrl: `/post/${postId}`,
          });
          refresh();
        }
      }

      const mentions = extractMentions(content.trim());
      if (mentions.length > 0) {
        const uniqueUsernames = mentions.map(mention => mention.slice(1));
        const mentionUsers = await Promise.all(uniqueUsernames.map(username => authService.getUserByUsername(username).catch(() => null)));
        await Promise.all(
          mentionUsers
            .filter(Boolean)
            .filter(mentionedUser => mentionedUser.userId !== user.userId)
            .map(mentionedUser => notificationService.createNotification({
              recipientId: mentionedUser.userId,
              actorId: user.userId,
              type: 'MENTION',
              message: `${user.fullName} mentioned you in a comment`,
              targetId: postId,
              targetType: 'COMMENT',
              deepLinkUrl: `/post/${postId}`,
            }))
        );
      }
      
      setContent('');
      if (onCommentAdded) onCommentAdded(newComment);
      
    } catch (err) {
      toast('Failed to post comment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (!user) return null;

  return (
    <div className="comment-composer">
      <UserAvatar user={user} size="sm" />
      <div className="comment-composer-input">
        <input
          ref={inputRef}
          type="text"
          placeholder={parentCommentId ? "Write a reply..." : "Write a comment..."}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSubmitting}
        />
        <button 
          className="comment-composer-btn"
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}
