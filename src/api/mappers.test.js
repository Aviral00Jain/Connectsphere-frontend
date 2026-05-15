import { describe, expect, it } from 'vitest';
import {
  mapComment,
  mapMedia,
  mapNotification,
  mapPost,
  mapStory,
  mapUserProfile,
} from './mappers';

describe('api mappers', () => {
  it('maps nullish API responses to null', () => {
    expect(mapUserProfile(null)).toBeNull();
    expect(mapPost(null)).toBeNull();
    expect(mapComment(null)).toBeNull();
    expect(mapNotification(null)).toBeNull();
    expect(mapStory(null)).toBeNull();
    expect(mapMedia(null)).toBeNull();
  });

  it('maps user profile fields and falls back to an avatar URL', () => {
    expect(mapUserProfile({
      id: 7,
      username: 'aviral',
      email: 'aviral@example.com',
      fullName: 'Aviral User',
      role: 'USER',
      provider: 'LOCAL',
      active: true,
      createdAt: '2026-05-01T10:00:00Z',
      updatedAt: '2026-05-02T10:00:00Z',
    })).toEqual({
      userId: 7,
      username: 'aviral',
      email: 'aviral@example.com',
      fullName: 'Aviral User',
      bio: '',
      profilePicUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aviral',
      role: 'USER',
      provider: 'LOCAL',
      isActive: true,
      createdAt: '2026-05-01T10:00:00Z',
      updatedAt: '2026-05-02T10:00:00Z',
    });
  });

  it('maps post and comment defaults for counters and deletion state', () => {
    expect(mapPost({
      id: 10,
      authorId: 2,
      content: 'hello',
      postType: 'TEXT',
      visibility: 'PUBLIC',
      moderationStatus: 'APPROVED',
    })).toMatchObject({
      postId: 10,
      authorId: 2,
      content: 'hello',
      mediaUrls: [],
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      flagged: false,
      isDeleted: false,
    });

    expect(mapComment({
      id: 12,
      postId: 10,
      authorId: 3,
      parentCommentId: null,
      content: 'nice',
    })).toMatchObject({
      commentId: 12,
      postId: 10,
      authorId: 3,
      likesCount: 0,
      isDeleted: false,
    });
  });

  it('maps notification, story, and media records', () => {
    expect(mapNotification({
      id: 4,
      receiverId: 1,
      actorId: 2,
      type: 'FOLLOW',
      message: 'Aviral followed you',
      targetId: 2,
      targetType: 'USER',
      deepLinkUrl: '/profile/aviral',
      isRead: false,
      createdAt: '2026-05-03T10:00:00Z',
    })).toMatchObject({
      notificationId: 4,
      recipientId: 1,
      actorId: 2,
      isRead: false,
    });

    expect(mapStory({
      id: 5,
      authorId: 2,
      mediaUrl: '/story.png',
      caption: 'demo',
      mediaType: 'IMAGE',
      active: true,
    })).toMatchObject({
      storyId: 5,
      viewsCount: 0,
      isActive: true,
    });

    expect(mapMedia({
      id: 6,
      postId: 10,
      uploaderId: 2,
      fileUrl: '/media.png',
      fileType: 'IMAGE',
      fileName: 'media.png',
      deleted: false,
    })).toMatchObject({
      mediaId: 6,
      linkedPostId: 10,
      uploaderId: 2,
      url: '/media.png',
      isDeleted: false,
    });
  });
});
