import { apiFetch } from './httpClient';
import { authService } from './authService';

export const followService = {
  async follow(followerId, followingId) {
    await apiFetch('/follows', {
      method: 'POST',
      body: { followerId, followingId },
    });
    return true;
  },

  async unfollow(followerId, followingId) {
    await apiFetch(`/follows?followerId=${followerId}&followingId=${followingId}`, {
      method: 'DELETE',
    });
    return true;
  },

  followUser(followerId, followingId) {
    return this.follow(followerId, followingId);
  },

  unfollowUser(followerId, followingId) {
    return this.unfollow(followerId, followingId);
  },

  async isFollowing(followerId, followingId) {
    const response = await apiFetch(`/follows/is-following?followerId=${followerId}&followingId=${followingId}`);
    return response.isFollowing;
  },

  async getFollowers(userId) {
    return apiFetch(`/follows/followers/${userId}`);
  },

  async getFollowing(userId) {
    return apiFetch(`/follows/following/${userId}`);
  },

  async getFollowerCount(userId) {
    const response = await apiFetch(`/follows/followers/${userId}/count`);
    return response.followerCount;
  },

  async getFollowingCount(userId) {
    const response = await apiFetch(`/follows/following/${userId}/count`);
    return response.followingCount;
  },

  async getMutualFollows(firstUserId, secondUserId) {
    return apiFetch(`/follows/mutual?firstUserId=${firstUserId}&secondUserId=${secondUserId}`);
  },

  async getSuggestedUsers(userId, limit = 5) {
    const ids = await apiFetch(`/follows/suggested/${userId}`);
    const users = await authService.getUsersByIds(ids);
    return users.slice(0, limit);
  },
};
