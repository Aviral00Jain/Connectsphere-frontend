import { apiFetch } from './httpClient';

export const likeService = {
  async likeTarget({ userId, targetId, targetType, reactionType = 'LIKE' }) {
    return apiFetch('/likes', {
      method: 'POST',
      body: { userId, targetId, targetType, reactionType },
    });
  },

  async unlikeTarget(userId, targetId, targetType) {
    await apiFetch(`/likes?userId=${userId}&targetId=${targetId}&targetType=${targetType}`, {
      method: 'DELETE',
    });
    return true;
  },

  async hasLiked(userId, targetId, targetType) {
    const response = await apiFetch(`/likes/has-liked?userId=${userId}&targetId=${targetId}&targetType=${targetType}`);
    return response.hasLiked;
  },

  async getLikesByTarget(targetId, targetType) {
    return apiFetch(`/likes/target?targetId=${targetId}&targetType=${targetType}`);
  },

  async getLikesByUser(userId) {
    return apiFetch(`/likes/user/${userId}`);
  },

  async getUserReaction(userId, targetId, targetType) {
    const likes = await this.getLikesByUser(userId);
    return likes.find(like => like.targetId === targetId && like.targetType === targetType) || null;
  },

  async getLikeCount(targetId, targetType) {
    const response = await apiFetch(`/likes/count?targetId=${targetId}&targetType=${targetType}`);
    return response.likeCount;
  },

  async getReactionSummary(targetId, targetType) {
    return apiFetch(`/likes/summary?targetId=${targetId}&targetType=${targetType}`);
  },

  async changeReaction(userId, targetId, targetType, newReactionType) {
    return apiFetch('/likes/change-reaction', {
      method: 'PUT',
      body: { userId, targetId, targetType, reactionType: newReactionType },
    });
  },
};
