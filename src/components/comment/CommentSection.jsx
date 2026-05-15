import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { commentService } from '../../api/commentService';
import CommentItem from './CommentItem';
import CommentComposer from './CommentComposer';
import { SkeletonPost } from '../common/Loader';
import './CommentSection.css';

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComments();
  }, [postId]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const data = await commentService.getCommentsByPost(postId);
      setComments(data);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentAdded = (newComment) => {
    setComments(prev => [newComment, ...prev]);
  };

  const handleCommentDeleted = (commentId) => {
    setComments(prev => prev.filter(c => c.commentId !== commentId));
  };

  return (
    <div className="comment-section">
      {user && <CommentComposer postId={postId} onCommentAdded={handleCommentAdded} />}
      
      <div className="comments-list">
        {loading ? (
          <div className="comments-loading">
            <SkeletonPost />
          </div>
        ) : comments.length > 0 ? (
          comments.map(comment => (
            <CommentItem 
              key={comment.commentId} 
              comment={comment} 
              onDelete={handleCommentDeleted} 
            />
          ))
        ) : (
          <div className="no-comments">
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        )}
      </div>
    </div>
  );
}
