import { apiFetch } from './httpClient';

export const reportService = {
  async createReport({ reporterId, targetId, targetType, reason }) {
    return apiFetch('/reports', {
      method: 'POST',
      body: { reporterId, targetId, targetType, reason },
    });
  },

  async getReports(status) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiFetch(`/reports${query}`);
  },

  async resolveReport(reportId, { status, adminNotes = '', removeContent = false }) {
    return apiFetch(`/reports/${reportId}/resolve`, {
      method: 'PUT',
      body: { status, adminNotes, removeContent },
    });
  },
};
