export function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatCount(num) {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(num);
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export function extractHashtags(text) {
  const matches = text.match(/#[\w]+/g);
  return matches ? [...new Set(matches.map(t => t.toLowerCase()))] : [];
}

export function extractMentions(text) {
  const matches = text.match(/@[\w]+/g);
  return matches ? [...new Set(matches.map(t => t.toLowerCase()))] : [];
}

export function highlightText(text) {
  if (!text) return text;
  return text
    .replace(/(#[\w]+)/g, (_, tag) => `<a class="hashtag-link" href="/hashtag/${encodeURIComponent(tag.slice(1))}">${tag}</a>`)
    .replace(/(@[\w]+)/g, (_, mention) => `<a class="mention-link" href="/profile/${encodeURIComponent(mention.slice(1))}">${mention}</a>`);
}

export function timeUntilExpiry(expiresAt) {
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return 'Expired';
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}
