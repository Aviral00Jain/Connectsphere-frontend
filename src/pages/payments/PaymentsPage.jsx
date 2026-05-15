import { useEffect, useMemo, useState, useCallback } from 'react';
import { CreditCard, Receipt, ShieldCheck, QrCode, Smartphone, Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { paymentService } from '../../api/paymentService';
import { formatDate } from '../../utils/formatDate';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { toast } from '../../components/common/Toast';
import './PaymentsPage.css';

const PAYMENT_TYPES = [
  { value: 'PREMIUM_SUBSCRIPTION', label: 'Premium Subscription', price: '499' },
  { value: 'PROMOTED_POST', label: 'Promoted Post', price: '99' },
  { value: 'DONATION', label: 'Donation', price: '49' },
];

export default function PaymentsPage() {
  const { user, isAdmin } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    amount: '499',
    paymentType: 'PREMIUM_SUBSCRIPTION',
  });

  useEffect(() => {
    loadPayments();
  }, [user?.userId, isAdmin]);

  async function loadPayments() {
    if (!user) return;

    setLoading(true);
    try {
      const data = isAdmin
        ? await paymentService.getAllPayments()
        : await paymentService.getPaymentsByUser(user.userId);
      setPayments(data);
    } catch (error) {
      toast(error.message || 'Unable to load payments right now', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Update amount when payment type changes
  function handleTypeChange(value) {
    const selected = PAYMENT_TYPES.find(t => t.value === value);
    setForm({
      paymentType: value,
      amount: selected ? selected.price : form.amount,
    });
  }

  // Open Razorpay Checkout popup
  const openRazorpayCheckout = useCallback(async (event) => {
    event.preventDefault();
    if (!user) return;

    setSubmitting(true);

    try {
      // Step 1: Create an order on the backend (calls Razorpay API)
      const order = await paymentService.createOrder({
        userId: user.userId,
        amount: form.amount,
        paymentType: form.paymentType,
      });

      // Step 2: Open Razorpay Checkout popup with all payment options
      const options = {
        key: order.razorpayKeyId,
        amount: order.amountInPaise,
        currency: order.currency,
        name: 'ConnectSphere',
        description: order.description,
        order_id: order.razorpayOrderId,
        prefill: {
          name: user.fullName || user.username || '',
          email: user.email || '',
        },
        theme: {
          color: '#6366f1',
          backdrop_color: 'rgba(15, 23, 42, 0.85)',
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            toast('Payment cancelled', 'warning');
            loadPayments(); // Refresh to show the PENDING record
          },
        },
        handler: async function (response) {
          // Step 3: Verify payment on the backend
          try {
            const verified = await paymentService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            setPayments(prev => {
              const exists = prev.find(p => p.id === verified.id);
              if (exists) {
                return prev.map(p => p.id === verified.id ? verified : p);
              }
              return [verified, ...prev];
            });

            toast('Payment successful! 🎉', 'success');
          } catch (err) {
            toast(err.message || 'Payment verification failed', 'error');
            loadPayments();
          } finally {
            setSubmitting(false);
          }
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', function (response) {
        toast(`Payment failed: ${response.error.description}`, 'error');
        setSubmitting(false);
        loadPayments();
      });

      razorpay.open();
    } catch (error) {
      toast(error.message || 'Unable to initiate payment', 'error');
      setSubmitting(false);
    }
  }, [user, form, loadPayments]);

  async function handleStatusUpdate(paymentId, status) {
    try {
      const updated = await paymentService.updatePaymentStatus(paymentId, status);
      setPayments(prev => prev.map(payment => payment.id === paymentId ? updated : payment));
      toast(`Payment marked ${status.toLowerCase()}`, 'success');
    } catch (error) {
      toast(error.message || 'Unable to update payment status', 'error');
    }
  }

  const summary = useMemo(() => ({
    total: payments.length,
    pending: payments.filter(payment => payment.status === 'PENDING').length,
    success: payments.filter(payment => payment.status === 'SUCCESS').length,
  }), [payments]);

  return (
    <div className="payments-page animate-fade-in-up">
      <section className="payments-hero glass-strong">
        <p className="payments-kicker">Payments</p>
        <h1>Secure payments powered by Razorpay</h1>
        <p className="payments-subtitle">
          Pay with Card, UPI, QR Code, Net Banking, or Wallets — all in one checkout.
        </p>
        <div className="payment-methods-bar">
          <div className="payment-method-chip">
            <CreditCard size={16} />
            <span>Card</span>
          </div>
          <div className="payment-method-chip">
            <Smartphone size={16} />
            <span>UPI</span>
          </div>
          <div className="payment-method-chip">
            <QrCode size={16} />
            <span>QR Code</span>
          </div>
          <div className="payment-method-chip">
            <Wallet size={16} />
            <span>Wallets</span>
          </div>
          <div className="payment-method-chip">
            <ShieldCheck size={16} />
            <span>Net Banking</span>
          </div>
        </div>
      </section>

      <section className="payments-summary">
        <div className="payments-summary-card glass">
          <Receipt size={18} />
          <div>
            <span>Total Payments</span>
            <strong>{summary.total}</strong>
          </div>
        </div>
        <div className="payments-summary-card glass">
          <CreditCard size={18} />
          <div>
            <span>Pending</span>
            <strong>{summary.pending}</strong>
          </div>
        </div>
        <div className="payments-summary-card glass">
          <ShieldCheck size={18} />
          <div>
            <span>Successful</span>
            <strong>{summary.success}</strong>
          </div>
        </div>
      </section>

      <section className="payments-card glass">
        <h2>Make a Payment</h2>
        <form className="payments-form" onSubmit={openRazorpayCheckout}>
          <label className="payments-field">
            <span>Payment Type</span>
            <select
              value={form.paymentType}
              onChange={(event) => handleTypeChange(event.target.value)}
            >
              {PAYMENT_TYPES.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label} — ₹{option.price}
                </option>
              ))}
            </select>
          </label>

          <label className="payments-field">
            <span>Amount (₹)</span>
            <input
              type="number"
              min="1"
              step="0.01"
              value={form.amount}
              onChange={(event) => setForm(prev => ({ ...prev, amount: event.target.value }))}
              required
            />
          </label>

          <div className="payments-actions">
            <Button type="submit" icon={CreditCard} loading={submitting}>
              {submitting ? 'Processing...' : 'Pay Now'}
            </Button>
          </div>
        </form>
      </section>

      <section className="payments-card glass">
        <h2>{isAdmin ? 'All Payments' : 'Your Payments'}</h2>
        {loading ? (
          <Loader size="lg" />
        ) : payments.length > 0 ? (
          <div className="payments-list">
            {payments.map(payment => (
              <article key={payment.id} className="payment-item">
                <div className="payment-copy">
                  <div className="payment-heading">
                    <h3>{payment.paymentType.replaceAll('_', ' ')}</h3>
                    <span className={`payment-status status-${payment.status.toLowerCase()}`}>{payment.status}</span>
                  </div>
                  <p>₹{Number(payment.amount).toFixed(2)} · Transaction {payment.transactionId}</p>
                  {payment.razorpayPaymentId && (
                    <p className="payment-razorpay-id">Razorpay: {payment.razorpayPaymentId}</p>
                  )}
                  <p>Created {formatDate(payment.createdAt)}</p>
                  {isAdmin && <p>User #{payment.userId}</p>}
                </div>

                {isAdmin && (
                  <div className="payment-controls">
                    <Button size="sm" variant="success" onClick={() => handleStatusUpdate(payment.id, 'SUCCESS')}>
                      Success
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleStatusUpdate(payment.id, 'FAILED')}>
                      Failed
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(payment.id, 'PENDING')}>
                      Pending
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No payments yet"
            message="Make a payment above to get started with ConnectSphere premium features."
          />
        )}
      </section>
    </div>
  );
}
