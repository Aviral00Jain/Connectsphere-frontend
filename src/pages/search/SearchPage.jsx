import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { authService } from '../../api/authService';
import { postService } from '../../api/postService';
import EmptyState from '../../components/common/EmptyState';
import PostCard from '../../components/post/PostCard';
import UserAvatar from '../../components/user/UserAvatar';

export default function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function runSearch() {
      if (!query) {
        setUsers([]);
        setPosts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [userResults, postResults] = await Promise.all([
          authService.searchUsers(query),
          postService.searchPosts(query.startsWith('#') ? query.slice(1) : query),
        ]);
        setUsers(userResults);
        setPosts(postResults);
      } finally {
        setLoading(false);
      }
    }

    runSearch();
  }, [query]);

  return (
    <div className="profile-page">
      <div className="glass-strong" style={{ borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)' }}>
        <h1 style={{ margin: 0, fontSize: 'var(--text-2xl)' }}>Search</h1>
        <p style={{ margin: 'var(--space-2) 0 0', color: 'var(--text-secondary)' }}>
          {query ? `Results for "${query}"` : 'Search for people, posts, and hashtags.'}
        </p>
      </div>

      {loading ? null : !users.length && !posts.length ? (
        <EmptyState
          icon={Search}
          title="No results found"
          message="Try another keyword, @username, or #hashtag."
        />
      ) : (
        <>
          {users.length > 0 && (
            <div className="glass-strong" style={{ borderRadius: 'var(--radius-xl)', padding: 'var(--space-5)' }}>
              <h2 style={{ marginTop: 0 }}>People</h2>
              <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
                {users.map(user => (
                  <Link
                    key={user.userId}
                    to={`/profile/${user.username}`}
                    style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', textDecoration: 'none' }}
                  >
                    <UserAvatar user={user} size="md" />
                    <div>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user.fullName}</div>
                      <div style={{ color: 'var(--text-secondary)' }}>@{user.username}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {posts.length > 0 && (
            <div className="feed-posts">
              {posts.map(post => (
                <PostCard key={post.postId} post={post} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
