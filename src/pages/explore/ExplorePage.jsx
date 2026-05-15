import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { postService } from '../../api/postService';
import PostCard from '../../components/post/PostCard';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonPost } from '../../components/common/Loader';

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPublicFeed() {
      setLoading(true);
      try {
        setPosts(await postService.getPublicFeed());
      } finally {
        setLoading(false);
      }
    }

    loadPublicFeed();
  }, []);

  return (
    <div className="feed-page">
      <div className="feed-posts">
        {loading ? (
          <>
            <SkeletonPost />
            <SkeletonPost />
          </>
        ) : posts.length ? (
          posts.map(post => <PostCard key={post.postId} post={post} />)
        ) : (
          <EmptyState
            icon={Compass}
            title="Nothing trending yet"
            message="Public posts will appear here as people start sharing."
          />
        )}
      </div>
    </div>
  );
}
