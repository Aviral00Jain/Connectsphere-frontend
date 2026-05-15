import { useState, useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/authService';
import { mediaService } from '../../api/mediaService';
import UserAvatar from '../user/UserAvatar';
import StoryViewer from './StoryViewer';
import { toast } from '../common/Toast';
import './StoryBar.css';

export default function StoryBar() {
  const { user } = useAuth();
  const [storyGroups, setStoryGroups] = useState([]);
  const [activeViewerGroup, setActiveViewerGroup] = useState(null);
  const fileInputRef = useRef(null);
  
  useEffect(() => {
    if (user) {
      loadStories();
    }
  }, [user]);

  const loadStories = async () => {
    mediaService.expireOldStories();
    const groups = await mediaService.getStoriesForFeed(user.userId);
    const groupsArray = await Promise.all(Object.entries(groups).map(async ([authorId, stories]) => ({
      authorId: Number(authorId),
      author: await authService.getUserById(Number(authorId)),
      stories: stories.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    })));

    groupsArray.sort((a, b) => {
      if (a.authorId === user.userId) return -1;
      if (b.authorId === user.userId) return 1;
      return 0;
    });

    setStoryGroups(groupsArray.filter(group => group.author));
  };

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const handleAddStory = () => {
    fileInputRef.current?.click();
  };

  const handleStoryFileSelected = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const mediaUrl = await readFileAsDataUrl(file);
      const mediaType = file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE';

      await mediaService.createStory({
        authorId: user.userId,
        mediaUrl,
        caption: file.name.replace(/\.[^.]+$/, ''),
        mediaType,
      });

      toast('Story added successfully', 'success');
      await loadStories();
    } catch (error) {
      toast(error.message || 'Failed to add story', 'error');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="story-bar-container">
      <div className="story-bar">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4"
          style={{ display: 'none' }}
          onChange={handleStoryFileSelected}
        />

        <div className="story-item add-story" onClick={handleAddStory}>
          <div className="add-story-btn">
            <Plus size={24} color="white" />
          </div>
          <span className="story-author-name">Add Story</span>
        </div>
        
        {storyGroups.map(group => {
          const { author } = group;
          if (!author) return null;
          
          return (
            <div 
              key={group.authorId} 
              className="story-item"
              onClick={() => setActiveViewerGroup(group)}
            >
              <UserAvatar 
                user={author} 
                size="lg" 
                hasStory={true} 
                isStoryActive={true} 
              />
              <span className="story-author-name">
                {author.userId === user.userId ? 'Your Story' : author.fullName.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>

      {activeViewerGroup && (
        <StoryViewer 
          group={activeViewerGroup} 
          onClose={() => {
            setActiveViewerGroup(null);
            loadStories(); // Refresh to update view counts
          }} 
        />
      )}
    </div>
  );
}
