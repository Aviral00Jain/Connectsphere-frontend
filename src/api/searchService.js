import { apiFetch } from './httpClient';

export const searchService = {
  async searchPosts(query) {
    return apiFetch(`/search?keyword=${encodeURIComponent(query)}`, { auth: false });
  },

  async searchUsers(query) {
    return apiFetch(`/api/v1/auth/search?keyword=${encodeURIComponent(query)}`, { auth: false });
  },

  async getTrendingHashtags(limit = 10) {
    const tags = await apiFetch('/search/hashtags/trending', { auth: false });
    return tags.slice(0, limit).map((tag, index) => ({
      hashtagId: `${tag}-${index}`,
      tag: tag.startsWith('#') ? tag : `#${tag}`,
      postCount: 0,
    }));
  },

  async getPostsByHashtag(tag) {
    return apiFetch(`/search/hashtags/${encodeURIComponent(tag.replace(/^#/, ''))}`, { auth: false });
  },

  async searchHashtags(query) {
    return apiFetch(`/search/hashtags?keyword=${encodeURIComponent(query.replace(/^#/, ''))}`, { auth: false });
  },

  async getHashtagCount(tag) {
    const response = await apiFetch(`/search/hashtags/${encodeURIComponent(tag.replace(/^#/, ''))}/count`, { auth: false });
    return response.postCount;
  },

  async getHashtagsForPost(postId) {
    return apiFetch(`/search/post/${postId}`, { auth: false });
  },
};
