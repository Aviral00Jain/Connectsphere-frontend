import { apiFetch } from './httpClient';
import { authService } from './authService';
import { paymentService } from './paymentService';
import { postService } from './postService';
import { searchService } from './searchService';
import { reportService } from './reportService';

export const adminService = {
  async getAllUsers() {
    return authService.getAllUsers();
  },

  async suspendUser(userId) {
    await apiFetch(`/api/v1/admin/users/${userId}/suspend`, { method: 'PUT' });
    return true;
  },

  async reactivateUser(userId) {
    await apiFetch(`/api/v1/admin/users/${userId}/reactivate`, { method: 'PUT' });
    return true;
  },

  async deleteUser(userId) {
    await apiFetch(`/api/v1/admin/users/${userId}`, { method: 'DELETE' });
    return true;
  },

  async getAllPosts() {
    return postService.getAllPosts();
  },

  async removePost(postId) {
    return postService.deletePost(postId);
  },

  async getPlatformStats() {
    const [userStats, postStats, topHashtags, recentPosts, payments] = await Promise.all([
      apiFetch('/api/v1/admin/users/stats'),
      apiFetch('/posts/stats'),
      searchService.getTrendingHashtags(5),
      postService.getAllPosts(),
      paymentService.getAllPayments().catch(() => []),
    ]);

    return {
      totalUsers: userStats.totalUsers,
      activeUsers: userStats.activeUsers,
      adminUsers: userStats.adminUsers,
      totalPosts: postStats.totalPosts,
      totalComments: postStats.totalComments,
      totalLikes: postStats.totalLikes,
      flaggedPosts: postStats.flaggedPosts,
      totalPayments: payments.length,
      successfulPayments: payments.filter(payment => payment.status === 'SUCCESS').length,
      topHashtags,
      recentPosts: recentPosts.slice(0, 5),
      recentPayments: payments.slice(0, 5),
      dailyActiveUsers: userStats.activeUsers,
    };
  },

  async getReports(status) {
    const reports = await reportService.getReports(status);

    return Promise.all(reports.map(async (report) => {
      const [reporter, targetUser] = await Promise.all([
        authService.getUserById(report.reporterId).catch(() => null),
        report.targetType === 'USER'
          ? authService.getUserById(report.targetId).catch(() => null)
          : Promise.resolve(null),
      ]);

      return {
        ...report,
        reporter,
        targetUser,
      };
    }));
  },

  async resolveReport(reportId, action) {
    const request =
      action === 'remove'
        ? { status: 'RESOLVED', adminNotes: 'Removed by admin', removeContent: true }
        : { status: 'REJECTED', adminNotes: 'Dismissed by admin', removeContent: false };

    return reportService.resolveReport(reportId, request);
  },

  async sendPlatformNotification(message) {
    const users = await authService.getAllUsers();
    return apiFetch('/notifications/bulk', {
      method: 'POST',
      body: {
        receiverIds: users.map(user => user.userId),
        actorId: null,
        type: 'SYSTEM',
        message,
        targetId: null,
        targetType: 'SYSTEM',
      },
    });
  },

  async getPayments() {
    return paymentService.getAllPayments();
  },

  async updatePaymentStatus(paymentId, status) {
    return paymentService.updatePaymentStatus(paymentId, status);
  },
};
