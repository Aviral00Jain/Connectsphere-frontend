import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { postService } from '../../api/postService';
import PostCard from '../../components/post/PostCard';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';

export default function PostDetailPage() {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPost() {
      setLoading(true);
      try {
        setPost(await postService.getPostById(postId));
      } catch {
        setPost(null);
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [postId]);

  if (loading) return <Loader size="lg" />;

  if (!post) {
    return (
      <EmptyState
        icon={FileText}
        title="Post not found"
        message="The post may have been deleted or you may not have access to it."
      />
    );
  }

  return (
    <div className="feed-page">
      <div className="feed-posts">
        <PostCard post={post} isDetailed />
      </div>
    </div>
  );
}
