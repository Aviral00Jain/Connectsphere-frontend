export const REACTION_TYPES = {
  LIKE: { emoji: '👍', label: 'Like', color: '#6366f1' },
  LOVE: { emoji: '❤️', label: 'Love', color: '#ef4444' },
  HAHA: { emoji: '😂', label: 'Haha', color: '#f59e0b' },
  WOW:  { emoji: '😮', label: 'Wow', color: '#f97316' },
  SAD:  { emoji: '😢', label: 'Sad', color: '#3b82f6' },
  ANGRY:{ emoji: '😡', label: 'Angry', color: '#dc2626' },
};

export const VISIBILITY = {
  PUBLIC: 'PUBLIC',
  FOLLOWERS: 'FOLLOWERS',
  PRIVATE: 'PRIVATE',
};

export const VISIBILITY_LABELS = {
  PUBLIC: { label: 'Public', icon: 'Globe' },
  FOLLOWERS: { label: 'Followers', icon: 'Users' },
  PRIVATE: { label: 'Only me', icon: 'Lock' },
};

export const NOTIFICATION_TYPES = {
  LIKE: 'LIKE',
  COMMENT: 'COMMENT',
  REPLY: 'REPLY',
  FOLLOW: 'FOLLOW',
  MENTION: 'MENTION',
};

export const NOTIFICATION_MESSAGES = {
  LIKE: 'reacted to your post',
  COMMENT: 'commented on your post',
  REPLY: 'replied to your comment',
  FOLLOW: 'started following you',
  MENTION: 'mentioned you in a post',
};

export const ROLES = {
  GUEST: 'GUEST',
  USER: 'USER',
  ADMIN: 'ADMIN',
};

export const POST_TYPES = {
  TEXT: 'TEXT',
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
};

export const MEDIA_TYPES = {
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
};

export const API_BASE = '/api/v1';
