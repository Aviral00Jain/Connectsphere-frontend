import { useState, useRef } from 'react';
import { Image, Video, Globe, Users, Lock, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { postService } from '../../api/postService';
import { mediaService } from '../../api/mediaService';
import { authService } from '../../api/authService';
import { notificationService } from '../../api/notificationService';
import { extractMentions } from '../../utils/formatDate';
import { toast } from '../common/Toast';
import Button from '../common/Button';
import UserAvatar from '../user/UserAvatar';
import './PostComposer.css';

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });

const VISIBILITY_OPTIONS = [
  { id: 'PUBLIC', label: 'Public', icon: Globe },
  { id: 'FOLLOWERS', label: 'Followers', icon: Users },
  { id: 'PRIVATE', label: 'Only me', icon: Lock },
];

export default function PostComposer({ onPostCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('PUBLIC');
  const [showVisibilityMenu, setShowVisibilityMenu] = useState(false);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  
  if (!user) return null;

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    if (mediaFiles.length + files.length > 4) {
      toast('Maximum 4 media files allowed', 'error');
      return;
    }
    
    // Create preview URLs
    const newMedia = files.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
      type: file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE'
    }));
    
    setMediaFiles(prev => [...prev, ...newMedia]);
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => {
      const newMedia = [...prev];
      URL.revokeObjectURL(newMedia[index].previewUrl);
      newMedia.splice(index, 1);
      return newMedia;
    });
  };

  const handleSubmit = async () => {
    if (!content.trim() && mediaFiles.length === 0) return;
    
    setIsSubmitting(true);
    try {
      const preparedMedia = await Promise.all(
        mediaFiles.map(async (media) => ({
          ...media,
          persistentUrl: await readFileAsDataUrl(media.file),
        }))
      );

      const mediaUrls = [];
      let postType = 'TEXT';
      
      if (preparedMedia.length > 0) {
        postType = preparedMedia[0].type;
        for (const media of preparedMedia) {
          mediaUrls.push(media.persistentUrl);
        }
      }
      
      const newPost = await postService.createPost({
        authorId: user.userId,
        content: content.trim(),
        mediaUrls,
        postType,
        visibility
      });

      if (preparedMedia.length > 0) {
        await Promise.all(preparedMedia.map(media => mediaService.uploadMedia({
          uploaderId: user.userId,
          url: media.persistentUrl,
          mediaType: media.type,
          linkedPostId: newPost.postId,
        })));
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
              message: `${user.fullName} mentioned you in a post`,
              targetId: newPost.postId,
              targetType: 'POST',
              deepLinkUrl: `/post/${newPost.postId}`,
            }))
        );
      }
      
      setContent('');
      mediaFiles.forEach((media) => {
        URL.revokeObjectURL(media.previewUrl);
      });
      setMediaFiles([]);
      if (onPostCreated) onPostCreated(newPost);
      toast('Post created successfully', 'success');
      
    } catch (err) {
      toast(err.message || 'Failed to create post', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const ActiveVisibilityIcon = VISIBILITY_OPTIONS.find(o => o.id === visibility).icon;

  return (
    <div className="post-composer glass-strong">
      <div className="composer-header">
        <UserAvatar user={user} size="md" />
        <textarea
          placeholder={`What's on your mind, ${user.fullName.split(' ')[0]}? Use #hashtags to join topics!`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      {mediaFiles.length > 0 && (
        <div className="composer-media-preview">
          {mediaFiles.map((media, i) => (
            <div key={i} className="media-preview-item">
              {media.type === 'IMAGE' ? (
                <img src={media.previewUrl} alt="Preview" />
              ) : (
                <video src={media.previewUrl} controls />
              )}
              <button className="remove-media-btn" onClick={() => removeMedia(i)}>
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="composer-footer">
        <div className="composer-actions">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleMediaUpload}
            multiple
            accept="image/jpeg,image/png,image/webp,video/mp4"
            style={{ display: 'none' }}
          />
          <button 
            className="composer-action-btn text-primary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting || mediaFiles.length >= 4}
          >
            <Image size={20} />
            <span className="hidden-mobile">Photo</span>
          </button>
          <button 
            className="composer-action-btn text-secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting || mediaFiles.length >= 4}
          >
            <Video size={20} />
            <span className="hidden-mobile">Video</span>
          </button>
          
          <div className="visibility-selector">
            <button 
              className="visibility-btn" 
              onClick={() => setShowVisibilityMenu(!showVisibilityMenu)}
            >
              <ActiveVisibilityIcon size={16} />
              <span className="hidden-mobile">{VISIBILITY_OPTIONS.find(o => o.id === visibility).label}</span>
            </button>
            
            {showVisibilityMenu && (
              <div className="visibility-dropdown animate-scale-in">
                {VISIBILITY_OPTIONS.map(opt => (
                  <button 
                    key={opt.id}
                    className={`visibility-option ${visibility === opt.id ? 'active' : ''}`}
                    onClick={() => {
                      setVisibility(opt.id);
                      setShowVisibilityMenu(false);
                    }}
                  >
                    <opt.icon size={16} />
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <Button 
          onClick={handleSubmit} 
          disabled={(!content.trim() && mediaFiles.length === 0) || isSubmitting}
          loading={isSubmitting}
        >
          Post
        </Button>
      </div>
    </div>
  );
}
