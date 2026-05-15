import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Play, Pause, Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/authService';
import { mediaService } from '../../api/mediaService';
import { formatDate } from '../../utils/formatDate';
import UserAvatar from '../user/UserAvatar';
import './StoryViewer.css';

const STORY_DURATION = 5000; // 5 seconds per story

export default function StoryViewer({ group, onClose }) {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [author, setAuthor] = useState(group.author || null);
  const progressInterval = useRef(null);
  
  const stories = group.stories;
  const currentStory = stories[currentIndex];

  useEffect(() => {
    if (group.author) {
      setAuthor(group.author);
      return;
    }

    let isMounted = true;

    async function loadAuthor() {
      const profile = await authService.getUserById(group.authorId);
      if (isMounted) setAuthor(profile);
    }

    loadAuthor();
    return () => {
      isMounted = false;
    };
  }, [group.author, group.authorId]);

  useEffect(() => {
    // Record view
    if (currentStory.authorId !== user.userId) {
      mediaService.viewStory(currentStory.storyId);
    }
  }, [currentIndex, currentStory, user.userId]);

  useEffect(() => {
    if (isPaused) {
      clearInterval(progressInterval.current);
      return;
    }

    progressInterval.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + (100 / (STORY_DURATION / 50)); // Update every 50ms
      });
    }, 50);

    return () => clearInterval(progressInterval.current);
  }, [currentIndex, isPaused]);

  useEffect(() => {
    // Reset progress when story changes
    setProgress(0);
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handlePointerDown = () => setIsPaused(true);
  const handlePointerUp = () => setIsPaused(false);

  if (!author) return null;

  const content = (
    <div className="story-viewer-overlay">
      <div className="story-viewer-content">
        {/* Progress Bars */}
        <div className="story-progress-container">
          {stories.map((s, i) => (
            <div key={s.storyId} className="story-progress-bg">
              <div 
                className="story-progress-fill"
                style={{ 
                  width: i === currentIndex ? `${progress}%` : i < currentIndex ? '100%' : '0%',
                  transition: isPaused ? 'none' : 'width 50ms linear'
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="story-header">
          <div className="story-author-info">
            <UserAvatar user={author} size="sm" />
            <span className="story-author-name">{author.fullName}</span>
            <span className="story-time">{formatDate(currentStory.createdAt)}</span>
          </div>
          
          <div className="story-controls">
            <button className="story-ctrl-btn" onClick={() => setIsPaused(!isPaused)}>
              {isPaused ? <Play size={20} /> : <Pause size={20} />}
            </button>
            <button className="story-ctrl-btn" onClick={onClose}>
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Media Container */}
        <div 
          className="story-media-container"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Navigation Areas */}
          <div className="story-nav-area prev" onClick={(e) => { e.stopPropagation(); handlePrev(); }}>
            {currentIndex > 0 && <ChevronLeft size={32} color="white" />}
          </div>
          
          {currentStory.mediaType === 'VIDEO' ? (
            <video 
              src={currentStory.mediaUrl} 
              autoPlay 
              muted 
              loop={false}
              className="story-media"
            />
          ) : (
            <img 
              src={currentStory.mediaUrl} 
              alt="Story" 
              className="story-media"
            />
          )}

          <div className="story-nav-area next" onClick={(e) => { e.stopPropagation(); handleNext(); }}>
            {currentIndex < stories.length - 1 && <ChevronRight size={32} color="white" />}
          </div>

          {currentStory.caption && (
            <div className="story-caption">
              <p>{currentStory.caption}</p>
            </div>
          )}
        </div>

        {/* Footer info (Views for own stories) */}
        {author.userId === user.userId && (
          <div className="story-footer">
            <div className="story-views">
              <Eye size={16} />
              <span>{currentStory.viewsCount} views</span>
            </div>
            <button 
              className="story-delete-btn"
              onClick={async () => {
                if(window.confirm('Delete this story?')) {
                  await mediaService.deleteStory(currentStory.storyId);
                  onClose();
                }
              }}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
