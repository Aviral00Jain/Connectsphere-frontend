import { apiFetch } from './httpClient';
import { mapComment } from './mappers';

export const commentService = {
  async addComment({ postId, authorId, content, parentCommentId = null }) {
    const comment = await apiFetch('/comments', {
      method: 'POST',
      body: { postId, authorId, content, parentCommentId },
    });
    return mapComment(comment);
  },

  async getCommentsByPost(postId) {
    const comments = await apiFetch(`/comments/post/${postId}`);
    return comments.map(mapComment).filter(comment => !comment.parentCommentId);
  },

  async getReplies(commentId) {
    const comments = await apiFetch(`/comments/replies/${commentId}`);
    return comments.map(mapComment);
  },

  async getCommentById(commentId) {
    const comment = await apiFetch(`/comments/${commentId}`);
    return mapComment(comment);
  },

  async updateComment(commentId, content) {
    const comment = await apiFetch(`/comments/${commentId}`, {
      method: 'PUT',
      body: { content },
    });
    return mapComment(comment);
  },

  async deleteComment(commentId) {
    await apiFetch(`/comments/${commentId}`, { method: 'DELETE' });
    return true;
  },

  async likeComment(commentId) {
    await apiFetch(`/comments/${commentId}/increment-like`, { method: 'PUT' });
    return this.getCommentById(commentId);
  },

  async unlikeComment(commentId) {
    await apiFetch(`/comments/${commentId}/decrement-like`, { method: 'PUT' });
    return this.getCommentById(commentId);
  },

  async getCommentCount(postId) {
    const comments = await this.getCommentsByPost(postId);
    return comments.length;
  },

  async getCommentsByUser(userId) {
    const comments = await apiFetch(`/comments/author/${userId}`);
    return comments.map(mapComment);
  },

  async getAllComments() {
    return [];
  },
};
