import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Hash } from 'lucide-react';
import { searchService } from '../../api/searchService';
import { postService } from '../../api/postService';
import PostCard from '../../components/post/PostCard';
import EmptyState from '../../components/common/EmptyState';

export default function HashtagPage() {
  const { tag = '' } = useParams();
  const normalizedTag = decodeURIComponent(tag).replace(/^#/, '');
  const [posts, setPosts] = useState([]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    async function loadHashtagFeed() {
      const records = await searchService.getPostsByHashtag(normalizedTag);
      const uniquePostIds = [...new Set(records.map(record => record.postId))];
      const postResults = await Promise.all(uniquePostIds.map(id => postService.getPostById(id).catch(() => null)));
      setPosts(postResults.filter(Boolean));
      setCount(await searchService.getHashtagCount(normalizedTag));
    }

    loadHashtagFeed();
  }, [normalizedTag]);

  return (
    <div className="profile-page">
      <div className="glass-strong" style={{ borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <Hash size={28} />
          <div>
            <h1 style={{ margin: 0, fontSize: 'var(--text-2xl)' }}>#{normalizedTag}</h1>
            <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--text-secondary)' }}>{count} indexed posts</p>
          </div>
        </div>
      </div>

      {posts.length ? (
        <div className="feed-posts">
          {posts.map(post => (
            <PostCard key={post.postId} post={post} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Hash}
          title="No posts for this hashtag yet"
          message="Try another hashtag or come back later."
        />
      )}
    </div>
  );
}
