import { generateId } from './formatDate';

const DEMO_AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Anna',
];

const DEMO_IMAGES = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&h=600&fit=crop',
];

export function seedDatabase() {
  if (localStorage.getItem('cs_seeded')) return;

  const now = new Date();
  const hours = (h) => new Date(now - h * 3600000).toISOString();
  const days = (d) => new Date(now - d * 86400000).toISOString();

  // ── Users ──
  const users = [
    { userId: 'u1', username: 'alexmorgan', email: 'alex@demo.com', passwordHash: 'demo123', fullName: 'Alex Morgan', bio: '📸 Photographer & traveler. Capturing moments that last forever.', profilePicUrl: DEMO_AVATARS[0], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(120) },
    { userId: 'u2', username: 'mariadev', email: 'maria@demo.com', passwordHash: 'demo123', fullName: 'Maria Rodriguez', bio: '💻 Full-stack developer | Open source enthusiast | Coffee addict ☕', profilePicUrl: DEMO_AVATARS[1], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(90) },
    { userId: 'u3', username: 'johndoe', email: 'john@demo.com', passwordHash: 'demo123', fullName: 'John Doe', bio: '🎨 Digital artist & UI designer. Making the web beautiful.', profilePicUrl: DEMO_AVATARS[2], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(80) },
    { userId: 'u4', username: 'sarahcodes', email: 'sarah@demo.com', passwordHash: 'demo123', fullName: 'Sarah Chen', bio: '🚀 Startup founder | Building the future one line at a time', profilePicUrl: DEMO_AVATARS[3], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(60) },
    { userId: 'u5', username: 'mikejones', email: 'mike@demo.com', passwordHash: 'demo123', fullName: 'Mike Jones', bio: '🏋️ Fitness & wellness | Living life to the fullest', profilePicUrl: DEMO_AVATARS[4], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(50) },
    { userId: 'u6', username: 'emmawilson', email: 'emma@demo.com', passwordHash: 'demo123', fullName: 'Emma Wilson', bio: '📚 Book lover & writer | Words have power', profilePicUrl: DEMO_AVATARS[5], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(45) },
    { userId: 'u7', username: 'davidtech', email: 'david@demo.com', passwordHash: 'demo123', fullName: 'David Kim', bio: '🤖 AI researcher | Machine learning | Future is now', profilePicUrl: DEMO_AVATARS[6], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(30) },
    { userId: 'u8', username: 'lisaart', email: 'lisa@demo.com', passwordHash: 'demo123', fullName: 'Lisa Park', bio: '🎵 Music producer & DJ | Beats that move your soul', profilePicUrl: DEMO_AVATARS[7], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(25) },
    { userId: 'admin', username: 'admin', email: 'admin@connectsphere.com', passwordHash: 'admin123', fullName: 'Admin User', bio: 'Platform Administrator', profilePicUrl: DEMO_AVATARS[8], role: 'ADMIN', provider: 'LOCAL', isActive: true, createdAt: days(365) },
    { userId: 'u9', username: 'annajames', email: 'anna@demo.com', passwordHash: 'demo123', fullName: 'Anna James', bio: '🌍 Travel blogger | 30 countries and counting', profilePicUrl: DEMO_AVATARS[9], role: 'USER', provider: 'LOCAL', isActive: true, createdAt: days(20) },
  ];

  // ── Posts ──
  const posts = [
    { postId: 'p1', authorId: 'u1', content: 'Just captured this amazing sunset at the Grand Canyon! 🌅 The colors were absolutely breathtaking. Nature never fails to amaze me. #photography #travel #nature #sunset', mediaUrls: [DEMO_IMAGES[0]], postType: 'IMAGE', visibility: 'PUBLIC', likesCount: 42, commentsCount: 8, sharesCount: 5, createdAt: hours(2), updatedAt: hours(2), isDeleted: false },
    { postId: 'p2', authorId: 'u2', content: 'Just shipped a major feature at work! 🚀 After 3 weeks of intense coding, the new real-time collaboration system is live. So proud of the team! #coding #webdev #tech #javascript', mediaUrls: [], postType: 'TEXT', visibility: 'PUBLIC', likesCount: 38, commentsCount: 12, sharesCount: 8, createdAt: hours(4), updatedAt: hours(4), isDeleted: false },
    { postId: 'p3', authorId: 'u3', content: 'New UI design concept for a social media dashboard. What do you think? 🎨 Feedback welcome! #design #ui #ux #creativity', mediaUrls: [DEMO_IMAGES[1]], postType: 'IMAGE', visibility: 'PUBLIC', likesCount: 56, commentsCount: 15, sharesCount: 10, createdAt: hours(6), updatedAt: hours(6), isDeleted: false },
    { postId: 'p4', authorId: 'u4', content: 'Excited to announce our startup just closed Series A! 🎉 $5M to build the future of collaborative coding. Thank you to everyone who believed in us! #startup #funding #tech #milestone', mediaUrls: [], postType: 'TEXT', visibility: 'PUBLIC', likesCount: 124, commentsCount: 28, sharesCount: 45, createdAt: hours(8), updatedAt: hours(8), isDeleted: false },
    { postId: 'p5', authorId: 'u5', content: 'Morning workout done! 💪 Remember: consistency beats intensity every single time. Show up every day and results will follow. #fitness #motivation #health #workout', mediaUrls: [DEMO_IMAGES[2]], postType: 'IMAGE', visibility: 'PUBLIC', likesCount: 33, commentsCount: 6, sharesCount: 3, createdAt: hours(10), updatedAt: hours(10), isDeleted: false },
    { postId: 'p6', authorId: 'u6', content: 'Just finished reading "The Midnight Library" by Matt Haig. Such a profound exploration of regret, possibility, and what makes life truly fulfilling. Highly recommend! 📖 #books #reading #literature', mediaUrls: [], postType: 'TEXT', visibility: 'PUBLIC', likesCount: 29, commentsCount: 9, sharesCount: 7, createdAt: hours(12), updatedAt: hours(12), isDeleted: false },
    { postId: 'p7', authorId: 'u7', content: 'Our new AI model just achieved 97.3% accuracy on the benchmark dataset! 🤖 The paper will be published next month. Exciting times for machine learning! #ai #machinelearning #research #tech', mediaUrls: [], postType: 'TEXT', visibility: 'PUBLIC', likesCount: 89, commentsCount: 20, sharesCount: 30, createdAt: hours(14), updatedAt: hours(14), isDeleted: false },
    { postId: 'p8', authorId: 'u8', content: 'New track dropping this Friday! 🎵 Been working on this beat for months. Here\'s a sneak peek from the studio session. Stay tuned! #music #producer #newrelease #beats', mediaUrls: [DEMO_IMAGES[3]], postType: 'IMAGE', visibility: 'PUBLIC', likesCount: 67, commentsCount: 14, sharesCount: 12, createdAt: hours(16), updatedAt: hours(16), isDeleted: false },
    { postId: 'p9', authorId: 'u1', content: 'Found this hidden waterfall during my hike today! 🌊 Sometimes the best discoveries happen when you go off the beaten path. @mariadev you need to see this! #adventure #hiking #nature', mediaUrls: [DEMO_IMAGES[4]], postType: 'IMAGE', visibility: 'PUBLIC', likesCount: 51, commentsCount: 11, sharesCount: 6, createdAt: days(1), updatedAt: days(1), isDeleted: false },
    { postId: 'p10', authorId: 'u9', content: 'Just arrived in Kyoto! 🇯🇵 The cherry blossoms are in full bloom and it\'s absolutely magical. Every corner is a postcard moment. #travel #japan #kyoto #cherryblossom', mediaUrls: [DEMO_IMAGES[5]], postType: 'IMAGE', visibility: 'PUBLIC', likesCount: 78, commentsCount: 18, sharesCount: 15, createdAt: days(1), updatedAt: days(1), isDeleted: false },
    { postId: 'p11', authorId: 'u2', content: 'Hot take: TypeScript is the best thing that happened to JavaScript. Fight me. 😄 #typescript #javascript #webdev #programming', mediaUrls: [], postType: 'TEXT', visibility: 'PUBLIC', likesCount: 95, commentsCount: 42, sharesCount: 20, createdAt: days(2), updatedAt: days(2), isDeleted: false },
    { postId: 'p12', authorId: 'u4', content: 'Team building day! Nothing brings a team together like escape rooms. We escaped in 45 minutes! 🔓 #teamwork #startup #culture #fun', mediaUrls: [], postType: 'TEXT', visibility: 'FOLLOWERS', likesCount: 22, commentsCount: 5, sharesCount: 1, createdAt: days(3), updatedAt: days(3), isDeleted: false },
  ];

  // ── Comments ──
  const comments = [
    { commentId: 'c1', postId: 'p1', authorId: 'u2', parentCommentId: null, content: 'Absolutely stunning! The colors are incredible. What camera did you use?', likesCount: 5, isDeleted: false, createdAt: hours(1.5), updatedAt: hours(1.5) },
    { commentId: 'c2', postId: 'p1', authorId: 'u1', parentCommentId: 'c1', content: 'Thanks Maria! I used a Sony A7III with a 24-70mm lens 📷', likesCount: 3, isDeleted: false, createdAt: hours(1), updatedAt: hours(1) },
    { commentId: 'c3', postId: 'p1', authorId: 'u3', parentCommentId: null, content: 'This is desktop wallpaper worthy! 🔥', likesCount: 8, isDeleted: false, createdAt: hours(1), updatedAt: hours(1) },
    { commentId: 'c4', postId: 'p2', authorId: 'u4', parentCommentId: null, content: 'Congrats on the launch! Real-time collab is so needed. What stack are you using?', likesCount: 4, isDeleted: false, createdAt: hours(3.5), updatedAt: hours(3.5) },
    { commentId: 'c5', postId: 'p2', authorId: 'u2', parentCommentId: 'c4', content: 'Thanks Sarah! We went with WebSockets + Redis pub/sub for the real-time layer', likesCount: 6, isDeleted: false, createdAt: hours(3), updatedAt: hours(3) },
    { commentId: 'c6', postId: 'p3', authorId: 'u1', parentCommentId: null, content: 'Love the glassmorphism effect! The color palette is perfect 👌', likesCount: 7, isDeleted: false, createdAt: hours(5), updatedAt: hours(5) },
    { commentId: 'c7', postId: 'p4', authorId: 'u7', parentCommentId: null, content: 'Huge congratulations! 🎉 Well deserved. The future of coding is collaborative.', likesCount: 12, isDeleted: false, createdAt: hours(7), updatedAt: hours(7) },
    { commentId: 'c8', postId: 'p4', authorId: 'u2', parentCommentId: null, content: 'This is amazing news! Can\'t wait to try the product.', likesCount: 9, isDeleted: false, createdAt: hours(7.5), updatedAt: hours(7.5) },
    { commentId: 'c9', postId: 'p7', authorId: 'u4', parentCommentId: null, content: '97.3%?! That\'s incredible! Can you share the model architecture?', likesCount: 15, isDeleted: false, createdAt: hours(13), updatedAt: hours(13) },
    { commentId: 'c10', postId: 'p10', authorId: 'u1', parentCommentId: null, content: 'Kyoto is on my bucket list! The cherry blossoms look magical 🌸', likesCount: 6, isDeleted: false, createdAt: hours(20), updatedAt: hours(20) },
  ];

  // ── Likes ──
  const likes = [
    { likeId: 'l1', userId: 'u2', targetId: 'p1', targetType: 'POST', reactionType: 'LOVE', createdAt: hours(1.8) },
    { likeId: 'l2', userId: 'u3', targetId: 'p1', targetType: 'POST', reactionType: 'LIKE', createdAt: hours(1.5) },
    { likeId: 'l3', userId: 'u4', targetId: 'p1', targetType: 'POST', reactionType: 'WOW', createdAt: hours(1.2) },
    { likeId: 'l4', userId: 'u1', targetId: 'p2', targetType: 'POST', reactionType: 'LIKE', createdAt: hours(3.5) },
    { likeId: 'l5', userId: 'u3', targetId: 'p2', targetType: 'POST', reactionType: 'LIKE', createdAt: hours(3) },
    { likeId: 'l6', userId: 'u1', targetId: 'p3', targetType: 'POST', reactionType: 'LOVE', createdAt: hours(5) },
    { likeId: 'l7', userId: 'u2', targetId: 'p4', targetType: 'POST', reactionType: 'LIKE', createdAt: hours(7) },
    { likeId: 'l8', userId: 'u5', targetId: 'p4', targetType: 'POST', reactionType: 'LOVE', createdAt: hours(7.5) },
    { likeId: 'l9', userId: 'u1', targetId: 'p7', targetType: 'POST', reactionType: 'WOW', createdAt: hours(13) },
  ];

  // ── Follows ──
  const follows = [
    { followId: 'f1', followerId: 'u1', followeeId: 'u2', status: 'ACTIVE', createdAt: days(60) },
    { followId: 'f2', followerId: 'u1', followeeId: 'u3', status: 'ACTIVE', createdAt: days(55) },
    { followId: 'f3', followerId: 'u1', followeeId: 'u4', status: 'ACTIVE', createdAt: days(40) },
    { followId: 'f4', followerId: 'u2', followeeId: 'u1', status: 'ACTIVE', createdAt: days(58) },
    { followId: 'f5', followerId: 'u2', followeeId: 'u4', status: 'ACTIVE', createdAt: days(45) },
    { followId: 'f6', followerId: 'u2', followeeId: 'u7', status: 'ACTIVE', createdAt: days(20) },
    { followId: 'f7', followerId: 'u3', followeeId: 'u1', status: 'ACTIVE', createdAt: days(50) },
    { followId: 'f8', followerId: 'u3', followeeId: 'u2', status: 'ACTIVE', createdAt: days(48) },
    { followId: 'f9', followerId: 'u4', followeeId: 'u1', status: 'ACTIVE', createdAt: days(38) },
    { followId: 'f10', followerId: 'u4', followeeId: 'u2', status: 'ACTIVE', createdAt: days(35) },
    { followId: 'f11', followerId: 'u4', followeeId: 'u7', status: 'ACTIVE', createdAt: days(15) },
    { followId: 'f12', followerId: 'u5', followeeId: 'u1', status: 'ACTIVE', createdAt: days(30) },
    { followId: 'f13', followerId: 'u6', followeeId: 'u1', status: 'ACTIVE', createdAt: days(25) },
    { followId: 'f14', followerId: 'u7', followeeId: 'u2', status: 'ACTIVE', createdAt: days(18) },
    { followId: 'f15', followerId: 'u7', followeeId: 'u4', status: 'ACTIVE', createdAt: days(12) },
    { followId: 'f16', followerId: 'u1', followeeId: 'u9', status: 'ACTIVE', createdAt: days(10) },
    { followId: 'f17', followerId: 'u9', followeeId: 'u1', status: 'ACTIVE', createdAt: days(9) },
    { followId: 'f18', followerId: 'u1', followeeId: 'u8', status: 'ACTIVE', createdAt: days(15) },
  ];

  // ── Notifications ──
  const notifications = [
    { notificationId: 'n1', recipientId: 'u1', actorId: 'u2', type: 'LIKE', message: 'Maria Rodriguez reacted to your post', targetId: 'p1', targetType: 'POST', isRead: false, createdAt: hours(1.8) },
    { notificationId: 'n2', recipientId: 'u1', actorId: 'u3', type: 'COMMENT', message: 'John Doe commented on your post', targetId: 'p1', targetType: 'POST', isRead: false, createdAt: hours(1) },
    { notificationId: 'n3', recipientId: 'u1', actorId: 'u5', type: 'FOLLOW', message: 'Mike Jones started following you', targetId: 'u5', targetType: 'USER', isRead: false, createdAt: days(1) },
    { notificationId: 'n4', recipientId: 'u1', actorId: 'u4', type: 'LIKE', message: 'Sarah Chen reacted to your post', targetId: 'p1', targetType: 'POST', isRead: true, createdAt: hours(1.2) },
    { notificationId: 'n5', recipientId: 'u1', actorId: 'u6', type: 'FOLLOW', message: 'Emma Wilson started following you', targetId: 'u6', targetType: 'USER', isRead: true, createdAt: days(2) },
    { notificationId: 'n6', recipientId: 'u2', actorId: 'u1', type: 'LIKE', message: 'Alex Morgan reacted to your post', targetId: 'p2', targetType: 'POST', isRead: false, createdAt: hours(3.5) },
    { notificationId: 'n7', recipientId: 'u2', actorId: 'u4', type: 'COMMENT', message: 'Sarah Chen commented on your post', targetId: 'p2', targetType: 'POST', isRead: false, createdAt: hours(3.5) },
  ];

  // ── Stories ──
  const stories = [
    { storyId: 's1', authorId: 'u1', mediaUrl: DEMO_IMAGES[0], caption: 'Golden hour vibes ✨', mediaType: 'IMAGE', viewsCount: 23, expiresAt: new Date(now.getTime() + 12 * 3600000).toISOString(), createdAt: hours(12), isActive: true },
    { storyId: 's2', authorId: 'u2', mediaUrl: DEMO_IMAGES[1], caption: 'Coding session 💻', mediaType: 'IMAGE', viewsCount: 18, expiresAt: new Date(now.getTime() + 8 * 3600000).toISOString(), createdAt: hours(16), isActive: true },
    { storyId: 's3', authorId: 'u4', mediaUrl: DEMO_IMAGES[2], caption: 'Team celebration! 🎉', mediaType: 'IMAGE', viewsCount: 45, expiresAt: new Date(now.getTime() + 6 * 3600000).toISOString(), createdAt: hours(18), isActive: true },
    { storyId: 's4', authorId: 'u9', mediaUrl: DEMO_IMAGES[5], caption: 'Kyoto nights 🌙', mediaType: 'IMAGE', viewsCount: 31, expiresAt: new Date(now.getTime() + 20 * 3600000).toISOString(), createdAt: hours(4), isActive: true },
  ];

  // ── Hashtags ──
  const hashtags = [
    { hashtagId: 'h1', tag: '#photography', postCount: 156, lastUsedAt: hours(2) },
    { hashtagId: 'h2', tag: '#travel', postCount: 234, lastUsedAt: hours(2) },
    { hashtagId: 'h3', tag: '#nature', postCount: 189, lastUsedAt: hours(2) },
    { hashtagId: 'h4', tag: '#coding', postCount: 312, lastUsedAt: hours(4) },
    { hashtagId: 'h5', tag: '#tech', postCount: 445, lastUsedAt: hours(8) },
    { hashtagId: 'h6', tag: '#webdev', postCount: 267, lastUsedAt: hours(4) },
    { hashtagId: 'h7', tag: '#design', postCount: 198, lastUsedAt: hours(6) },
    { hashtagId: 'h8', tag: '#startup', postCount: 178, lastUsedAt: hours(8) },
    { hashtagId: 'h9', tag: '#fitness', postCount: 145, lastUsedAt: hours(10) },
    { hashtagId: 'h10', tag: '#ai', postCount: 356, lastUsedAt: hours(14) },
    { hashtagId: 'h11', tag: '#javascript', postCount: 289, lastUsedAt: hours(4) },
    { hashtagId: 'h12', tag: '#music', postCount: 167, lastUsedAt: hours(16) },
    { hashtagId: 'h13', tag: '#books', postCount: 134, lastUsedAt: hours(12) },
    { hashtagId: 'h14', tag: '#sunset', postCount: 112, lastUsedAt: hours(2) },
    { hashtagId: 'h15', tag: '#machinelearning', postCount: 223, lastUsedAt: hours(14) },
  ];

  // ── Reports ──
  const reports = [
    { reportId: 'r1', reporterId: 'u5', targetId: 'p11', targetType: 'POST', reason: 'Controversial opinion generating heated arguments', status: 'PENDING', createdAt: days(1) },
    { reportId: 'r2', reporterId: 'u6', targetId: 'c9', targetType: 'COMMENT', reason: 'Spam link in comment', status: 'PENDING', createdAt: days(2) },
  ];

  // Save all to localStorage
  localStorage.setItem('cs_users', JSON.stringify(users));
  localStorage.setItem('cs_posts', JSON.stringify(posts));
  localStorage.setItem('cs_comments', JSON.stringify(comments));
  localStorage.setItem('cs_likes', JSON.stringify(likes));
  localStorage.setItem('cs_follows', JSON.stringify(follows));
  localStorage.setItem('cs_notifications', JSON.stringify(notifications));
  localStorage.setItem('cs_stories', JSON.stringify(stories));
  localStorage.setItem('cs_hashtags', JSON.stringify(hashtags));
  localStorage.setItem('cs_reports', JSON.stringify(reports));
  localStorage.setItem('cs_media', JSON.stringify([]));
  localStorage.setItem('cs_seeded', 'true');
}

export function resetDatabase() {
  const keys = ['cs_users','cs_posts','cs_comments','cs_likes','cs_follows','cs_notifications','cs_stories','cs_hashtags','cs_reports','cs_media','cs_seeded','cs_auth_token','cs_current_user'];
  keys.forEach(k => localStorage.removeItem(k));
  seedDatabase();
}
