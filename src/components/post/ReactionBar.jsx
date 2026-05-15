import { useState, useEffect, useRef } from 'react';
import { ThumbsUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { likeService } from '../../api/likeService';
import { postService } from '../../api/postService';
import { notificationService } from '../../api/notificationService';
import { REACTION_TYPES } from '../../utils/constants';
import './ReactionBar.css';

export default function ReactionBar({ targetId, targetType, initialCount = 0 }) {
  const { user } = useAuth();
  const { refresh } = useNotifications();
  const [hasLiked, setHasLiked] = useState(false);
  const [currentReaction, setCurrentReaction] = useState(null);
  const [reactionCount, setReactionCount] = useState(initialCount);
  const [reactionSummary, setReactionSummary] = useState({});
  const [showPicker, setShowPicker] = useState(false);
  const hideTimeoutRef = useRef(null);

  useEffect(() => {
    if (user) {
      async function loadReactionState() {
        const currentLike = await likeService.getUserReaction(user.userId, targetId, targetType);
        setHasLiked(Boolean(currentLike));
        setCurrentReaction(currentLike?.reactionType || null);
        setReactionSummary(await likeService.getReactionSummary(targetId, targetType));
        setReactionCount(await likeService.getLikeCount(targetId, targetType));
      }

      loadReactionState();
    }
  }, [user, targetId, targetType]);

  const handleReact = async (type = 'LIKE') => {
    if (!user) return;

    if (hasLiked && currentReaction === type) {
      await likeService.unlikeTarget(user.userId, targetId, targetType);
      setHasLiked(false);
      setCurrentReaction(null);
      setReactionCount(prev => Math.max(0, prev - 1));
      if (targetType === 'POST') await postService.decrementLikes(targetId);
    } else {
      await likeService.likeTarget({
        userId: user.userId,
        targetId,
        targetType,
        reactionType: type
      });
      
      if (!hasLiked) {
        setReactionCount(prev => prev + 1);
        if (targetType === 'POST') await postService.incrementLikes(targetId);
        
        const targetObj = targetType === 'POST' ? await postService.getPostById(targetId) : null;
        if (targetObj && targetObj.authorId !== user.userId) {
          await notificationService.createNotification({
            recipientId: targetObj.authorId,
            actorId: user.userId,
            type: 'LIKE',
            message: `${user.fullName} reacted to your ${targetType.toLowerCase()}`,
            targetId,
            targetType
          });
          refresh(); // refresh our local context (though they are different users in reality)
        }
      }
      
      setHasLiked(true);
      setCurrentReaction(type);
    }
    
    setReactionSummary(await likeService.getReactionSummary(targetId, targetType));
    setShowPicker(false);
  };

  const handleMouseEnter = () => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    setShowPicker(true);
  };

  const handleMouseLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      setShowPicker(false);
    }, 300);
  };

  const activeColor = currentReaction ? REACTION_TYPES[currentReaction].color : 'var(--text-secondary)';
  const ActionIcon = currentReaction && REACTION_TYPES[currentReaction].emoji ? null : ThumbsUp;

  // Get top 3 reactions for the summary
  const topReactions = Object.entries(reactionSummary)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0]);

  return (
    <div 
      className="reaction-container"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showPicker && (
        <div className="reaction-picker animate-scale-in">
          {Object.entries(REACTION_TYPES).map(([type, data]) => (
            <button
              key={type}
              className="reaction-picker-btn"
              onClick={() => handleReact(type)}
              title={data.label}
            >
              <span className="reaction-emoji">{data.emoji}</span>
            </button>
          ))}
        </div>
      )}

      <button 
        className={`action-btn ${hasLiked ? 'active' : ''}`}
        onClick={() => handleReact(currentReaction || 'LIKE')}
        style={{ color: hasLiked ? activeColor : undefined }}
      >
        {ActionIcon ? (
          <ActionIcon size={20} fill={hasLiked ? activeColor : 'none'} />
        ) : (
          <span className="reaction-active-emoji">{REACTION_TYPES[currentReaction].emoji}</span>
        )}
        <span className="reaction-label hidden-mobile">
          {currentReaction ? REACTION_TYPES[currentReaction].label : 'Like'}
        </span>
        
        {reactionCount > 0 && (
          <div className="reaction-summary">
            {topReactions.map((type, i) => (
              <span key={type} className="summary-emoji" style={{ zIndex: 3 - i }}>
                {REACTION_TYPES[type].emoji}
              </span>
            ))}
            <span className="summary-count">{reactionCount}</span>
          </div>
        )}
      </button>
    </div>
  );
}
