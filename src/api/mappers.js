export function mapUserProfile(user) {
  if (!user) return null;

  return {
    userId: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    bio: user.bio || '',
    profilePicUrl: user.profilePicUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
    role: user.role,
    provider: user.provider,
    isActive: user.active,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function mapPost(post) {
  if (!post) return null;

  return {
    postId: post.id,
    authorId: post.authorId,
    content: post.content,
    mediaUrls: post.mediaUrls || [],
    postType: post.postType,
    visibility: post.visibility,
    likesCount: post.likesCount ?? 0,
    commentsCount: post.commentsCount ?? 0,
    sharesCount: post.sharesCount ?? 0,
    flagged: post.flagged ?? false,
    moderationStatus: post.moderationStatus,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    isDeleted: false,
  };
}

export function mapComment(comment) {
  if (!comment) return null;

  return {
    commentId: comment.id,
    postId: comment.postId,
    authorId: comment.authorId,
    parentCommentId: comment.parentCommentId,
    content: comment.content,
    likesCount: comment.likesCount ?? 0,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    isDeleted: false,
  };
}

export function mapNotification(notification) {
  if (!notification) return null;

  return {
    notificationId: notification.id,
    recipientId: notification.receiverId,
    actorId: notification.actorId,
    type: notification.type,
    message: notification.message,
    targetId: notification.targetId,
    targetType: notification.targetType,
    deepLinkUrl: notification.deepLinkUrl,
    isRead: notification.isRead,
    createdAt: notification.createdAt,
  };
}

export function mapStory(story) {
  if (!story) return null;

  return {
    storyId: story.id,
    authorId: story.authorId,
    mediaUrl: story.mediaUrl,
    caption: story.caption,
    mediaType: story.mediaType,
    viewsCount: story.viewsCount ?? 0,
    expiresAt: story.expiresAt,
    createdAt: story.createdAt,
    isActive: story.active,
  };
}

export function mapMedia(media) {
  if (!media) return null;

  return {
    mediaId: media.id,
    linkedPostId: media.postId,
    uploaderId: media.uploaderId,
    url: media.fileUrl,
    mediaType: media.fileType,
    fileName: media.fileName,
    uploadedAt: media.createdAt,
    isDeleted: media.deleted,
  };
}
