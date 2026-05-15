import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { postService } from '../../api/postService';
import StoryBar from '../../components/story/StoryBar';
import PostComposer from '../../components/post/PostComposer';
import PostCard from '../../components/post/PostCard';
import SuggestedUsers from '../../components/user/SuggestedUsers';
import { SkeletonPost } from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { FileText } from 'lucide-react';
import './FeedPage.css';

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeed();
  }, [user]);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const feedData = user
        ? await postService.getFeedForUser(user.userId)
        : await postService.getPublicFeed();
      setPosts(feedData);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts(prev => prev.map(p => p.postId === updatedPost.postId ? updatedPost : p));
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p.postId !== postId));
  };

  return (
    <div className="feed-page">
      {user && <StoryBar />}
      {user && <PostComposer onPostCreated={handlePostCreated} />}
      
      {user && (
        <div className="mobile-suggested-users">
          <SuggestedUsers />
        </div>
      )}

      <div className="feed-posts">
        {loading ? (
          <>
            <SkeletonPost />
            <SkeletonPost />
            <SkeletonPost />
          </>
        ) : posts.length > 0 ? (
          posts.map(post => (
            <PostCard 
              key={post.postId} 
              post={post} 
              onUpdate={handlePostUpdated}
              onDelete={handlePostDeleted}
            />
          ))
        ) : (
          <EmptyState 
            icon={FileText}
            title="Your feed is empty"
            message={user ? 'Follow more people or create a post to get started!' : 'No public posts are available yet.'}
          />
        )}
      </div>
    </div>
  );
}
