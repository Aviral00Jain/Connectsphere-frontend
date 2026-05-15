import { apiFetch } from './httpClient';
import { mapPost } from './mappers';
import { followService } from './followService';

export const postService = {
  async createPost({ authorId, content, mediaUrls = [], postType = 'TEXT', visibility = 'PUBLIC' }) {
    const post = await apiFetch('/posts', {
      method: 'POST',
      body: {
        authorId,
        content,
        mediaUrls,
        postType: mediaUrls.length > 0 ? postType : 'TEXT',
        visibility,
      },
    });
    return mapPost(post);
  },

  async getPostById(postId) {
    const post = await apiFetch(`/posts/${postId}`);
    return mapPost(post);
  },

  async getPostsByUser(userId) {
    const posts = await apiFetch(`/posts/author/${userId}`);
    return posts.map(mapPost);
  },

  async getFeedForUser(userId) {
    const followingIds = await followService.getFollowing(userId);
    const authorIds = [...new Set([userId, ...followingIds])];
    const query = authorIds.map(id => `authorIds=${encodeURIComponent(id)}`).join('&');
    const posts = await apiFetch(`/posts/feed?${query}`);
    return posts.map(mapPost);
  },

  async getPublicFeed() {
    const posts = await apiFetch('/posts/public', { auth: false });
    return posts.map(mapPost);
  },

  async updatePost(postId, updates) {
    const post = await apiFetch(`/posts/${postId}`, {
      method: 'PUT',
      body: {
        content: updates.content,
        mediaUrls: updates.mediaUrls,
        visibility: updates.visibility,
      },
    });
    return mapPost(post);
  },

  async deletePost(postId) {
    await apiFetch(`/posts/${postId}`, { method: 'DELETE' });
    return true;
  },

  async searchPosts(query) {
    const posts = await apiFetch(`/posts/search?keyword=${encodeURIComponent(query)}`, { auth: false });
    return posts.map(mapPost);
  },

  async changeVisibility(postId, visibility) {
    const post = await apiFetch(`/posts/${postId}/visibility?visibility=${encodeURIComponent(visibility)}`, {
      method: 'PUT',
    });
    return mapPost(post);
  },

  async incrementLikes(postId) {
    await apiFetch(`/posts/${postId}/increment-like`, { method: 'PUT' });
  },

  async decrementLikes(postId) {
    await apiFetch(`/posts/${postId}/decrement-like`, { method: 'PUT' });
  },

  async incrementComments(postId) {
    await apiFetch(`/posts/${postId}/increment-comment`, { method: 'PUT' });
  },

  async decrementComments(postId) {
    await apiFetch(`/posts/${postId}/decrement-comment`, { method: 'PUT' });
  },

  async getPostCount(userId) {
    const posts = await this.getPostsByUser(userId);
    return posts.length;
  },

  async getAllPosts() {
    const posts = await apiFetch('/posts');
    return posts.map(mapPost);
  },
};
