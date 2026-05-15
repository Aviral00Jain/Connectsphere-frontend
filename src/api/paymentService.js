import { apiFetch } from './httpClient';

export const paymentService = {
  /**
   * Creates a Razorpay order on the backend and returns checkout details.
   * This is the first step of the payment flow.
   */
  async createOrder({ userId, amount, paymentType }) {
    return apiFetch('/payments/order', {
      method: 'POST',
      body: {
        userId,
        amount: Number(amount),
        paymentType,
      },
    });
  },

  /**
   * Verifies payment after Razorpay Checkout succeeds.
   * Sends the Razorpay callback data to the backend for HMAC signature verification.
   */
  async verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    return apiFetch('/payments/verify', {
      method: 'POST',
      body: {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      },
    });
  },

  // ─── Legacy CRUD endpoints ────────────────────────────────

  async createPayment({ userId, amount, paymentType }) {
    return apiFetch('/payments', {
      method: 'POST',
      body: {
        userId,
        amount: Number(amount),
        paymentType,
      },
    });
  },

  async getPaymentById(paymentId) {
    return apiFetch(`/payments/${paymentId}`);
  },

  async getPaymentsByUser(userId) {
    return apiFetch(`/payments/user/${userId}`);
  },

  async getAllPayments() {
    return apiFetch('/payments');
  },

  async updatePaymentStatus(paymentId, status) {
    return apiFetch(`/payments/${paymentId}/status`, {
      method: 'PUT',
      body: { status },
    });
  },
};
