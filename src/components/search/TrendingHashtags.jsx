import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import { searchService } from '../../api/searchService';
import { formatCount } from '../../utils/formatDate';
import './TrendingHashtags.css';

export default function TrendingHashtags({ limit = 5 }) {
  const [hashtags, setHashtags] = useState([]);

  useEffect(() => {
    async function loadTrendingHashtags() {
      setHashtags(await searchService.getTrendingHashtags(limit));
    }

    loadTrendingHashtags();
  }, [limit]);

  if (hashtags.length === 0) return null;

  return (
    <div className="trending-widget glass-strong">
      <div className="trending-header">
        <TrendingUp size={20} className="trending-icon" />
        <h3>Trending Topics</h3>
      </div>
      <div className="trending-list">
        {hashtags.map((h, i) => (
          <Link key={h.hashtagId} to={`/hashtag/${encodeURIComponent(h.tag)}`} className="trending-item">
            <div className="trending-rank">{i + 1}</div>
            <div className="trending-info">
              <span className="trending-tag">{h.tag}</span>
              <span className="trending-count">{formatCount(h.postCount)} posts</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
