import { apiFetch } from './httpClient';
import { mapMedia, mapStory } from './mappers';
import { followService } from './followService';

export const mediaService = {
  async uploadMedia({ uploaderId, url, mediaType, linkedPostId }) {
    const media = await apiFetch('/media', {
      method: 'POST',
      body: {
        postId: linkedPostId,
        uploaderId,
        fileName: `upload-${Date.now()}`,
        fileType: mediaType,
        fileUrl: url,
      },
    });
    return mapMedia(media);
  },

  async createStory({ authorId, mediaUrl, caption, mediaType = 'IMAGE' }) {
    const story = await apiFetch('/stories', {
      method: 'POST',
      body: { authorId, mediaUrl, caption, mediaType },
    });
    return mapStory(story);
  },

  async getActiveStories(authorIds) {
    const query = authorIds.map(id => `authorIds=${encodeURIComponent(id)}`).join('&');
    const stories = await apiFetch(`/stories/feed?${query}`);
    return stories.map(mapStory);
  },

  async getStoriesByUser(userId) {
    const stories = await apiFetch(`/stories/user/${userId}`);
    return stories.map(mapStory);
  },

  async getStoriesForFeed(userId) {
    const followingIds = await followService.getFollowing(userId);
    const authorIds = [...new Set([userId, ...followingIds])];
    const stories = await this.getActiveStories(authorIds);
    const grouped = {};

    stories.forEach(story => {
      if (!grouped[story.authorId]) grouped[story.authorId] = [];
      grouped[story.authorId].push(story);
    });

    return grouped;
  },

  async viewStory(storyId) {
    const story = await apiFetch(`/stories/${storyId}/view`, { method: 'PUT' });
    return mapStory(story);
  },

  async deleteStory(storyId) {
    await apiFetch(`/stories/${storyId}`, { method: 'DELETE' });
    return true;
  },

  expireOldStories() {
    return true;
  },
};
