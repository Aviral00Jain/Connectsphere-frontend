import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, UserCheck, FileText, MessageCircle, Heart,
  AlertTriangle, CreditCard, IndianRupee, Shield, Search,
  Send, TrendingUp, Hash, Eye, Megaphone, BarChart3,
  UserX, Trash2, CheckCircle, XCircle, Clock
} from 'lucide-react';
import { adminService } from '../../api/adminService';
import { formatDate } from '../../utils/formatDate';
import { toast } from '../../components/common/Toast';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import './AdminPage.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'reports', label: 'Reports', icon: AlertTriangle },
  { id: 'payments', label: 'Payments', icon: CreditCard },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [reportFilter, setReportFilter] = useState('ALL');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSending, setBroadcastSending] = useState(false);

  // ─── Load Data ────────────────────────────────────────
  useEffect(() => {
    async function loadAdminData() {
      setLoading(true);
      try {
        const [nextStats, nextUsers, nextReports, nextPayments] = await Promise.all([
          adminService.getPlatformStats(),
          adminService.getAllUsers(),
          adminService.getReports().catch(() => []),
          adminService.getPayments().catch(() => []),
        ]);

        setStats(nextStats);
        setUsers(nextUsers);
        setReports(nextReports);
        setPayments(nextPayments);
      } catch (error) {
        toast(error.message || 'Unable to load admin dashboard', 'error');
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();
  }, []);

  // ─── Stat Cards ───────────────────────────────────────
  const statCards = useMemo(() => {
    if (!stats) return [];
    return [
      { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'users' },
      { label: 'Active Users', value: stats.activeUsers, icon: UserCheck, color: 'active' },
      { label: 'Total Posts', value: stats.totalPosts, icon: FileText, color: 'posts' },
      { label: 'Comments', value: stats.totalComments, icon: MessageCircle, color: 'comments' },
      { label: 'Likes', value: stats.totalLikes, icon: Heart, color: 'likes' },
      { label: 'Open Reports', value: reports.filter(r => r.status === 'OPEN').length, icon: AlertTriangle, color: 'reports' },
      { label: 'Payments', value: stats.totalPayments, icon: CreditCard, color: 'payments' },
      { label: 'Successful', value: stats.successfulPayments, icon: IndianRupee, color: 'revenue' },
    ];
  }, [stats, reports]);

  // ─── Filtered Lists ───────────────────────────────────
  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return users;
    const q = userSearch.toLowerCase();
    return users.filter(u =>
      u.fullName?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const filteredReports = useMemo(() => {
    if (reportFilter === 'ALL') return reports;
    return reports.filter(r => r.targetType === reportFilter);
  }, [reports, reportFilter]);

  // ─── Actions ──────────────────────────────────────────
  const handleSuspendToggle = useCallback(async (user) => {
    try {
      if (user.isActive) {
        await adminService.suspendUser(user.userId);
        toast(`Suspended @${user.username}`, 'success');
      } else {
        await adminService.reactivateUser(user.userId);
        toast(`Reactivated @${user.username}`, 'success');
      }
      setUsers(prev => prev.map(u =>
        u.userId === user.userId ? { ...u, isActive: !u.isActive } : u
      ));
    } catch (error) {
      toast(error.message || 'Action failed', 'error');
    }
  }, []);

  const handleDeleteUser = useCallback(async (user) => {
    if (!window.confirm(`Permanently delete @${user.username}? This cannot be undone.`)) return;
    try {
      await adminService.deleteUser(user.userId);
      setUsers(prev => prev.filter(u => u.userId !== user.userId));
      toast(`Deleted @${user.username}`, 'success');
    } catch (error) {
      toast(error.message || 'Failed to delete user', 'error');
    }
  }, []);

  const handleResolveReport = useCallback(async (reportId, action) => {
    try {
      const resolved = await adminService.resolveReport(reportId, action);
      setReports(prev => prev.map(r =>
        r.id === reportId ? { ...r, ...resolved } : r
      ));
      toast(action === 'remove' ? 'Content removed' : 'Report dismissed', 'success');
    } catch (error) {
      toast(error.message || 'Failed to resolve report', 'error');
    }
  }, []);

  const handlePaymentStatus = useCallback(async (paymentId, status) => {
    try {
      const updated = await adminService.updatePaymentStatus(paymentId, status);
      setPayments(prev => prev.map(p =>
        p.id === paymentId ? updated : p
      ));
      toast(`Payment marked ${status.toLowerCase()}`, 'success');
    } catch (error) {
      toast(error.message || 'Failed to update payment', 'error');
    }
  }, []);

  const handleBroadcast = useCallback(async () => {
    if (!broadcastMessage.trim()) return;
    setBroadcastSending(true);
    try {
      await adminService.sendPlatformNotification(broadcastMessage.trim());
      setBroadcastMessage('');
      toast('Broadcast sent to all users! 📢', 'success');
    } catch (error) {
      toast(error.message || 'Failed to send broadcast', 'error');
    } finally {
      setBroadcastSending(false);
    }
  }, [broadcastMessage]);

  // ─── Loading State ────────────────────────────────────
  if (loading) {
    return (
      <div className="admin-dashboard animate-fade-in-up">
        <div className="admin-hero glass-strong">
          <p className="admin-hero-kicker">Admin Panel</p>
          <h1>Loading Dashboard...</h1>
        </div>
        <div style={{ padding: '3rem', display: 'flex', justifyContent: 'center' }}>
          <Loader size="lg" />
        </div>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────
  return (
    <div className="admin-dashboard animate-fade-in-up">

      {/* Hero */}
      <section className="admin-hero glass-strong">
        <p className="admin-hero-kicker"><Shield size={12} /> Admin Panel</p>
        <h1>Platform Dashboard</h1>
        <p className="admin-hero-subtitle">
          Manage users, moderate content, oversee payments, and monitor platform health.
        </p>
      </section>

      {/* Stat Cards */}
      <div className="admin-stats-grid">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="admin-stat-card">
            <div className={`admin-stat-icon ${color}`}>
              <Icon size={20} />
            </div>
            <div className="admin-stat-info">
              <span className="admin-stat-value">{value ?? 0}</span>
              <span className="admin-stat-label">{label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`admin-tab ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
            {label}
          </button>
        ))}
      </div>

      {/* ═════════════════════ OVERVIEW TAB ═════════════════════ */}
      {activeTab === 'overview' && (
        <>
          <div className="admin-quick-grid">
            {/* Trending Hashtags */}
            <div className="admin-quick-card">
              <h3><TrendingUp size={16} /> Trending Hashtags</h3>
              <div className="admin-quick-list">
                {stats?.topHashtags?.length > 0 ? stats.topHashtags.map((tag, i) => (
                  <div key={tag.hashtagId || i} className="admin-quick-item">
                    <span className="label"><Hash size={13} style={{ verticalAlign: -2 }} /> {tag.tag}</span>
                  </div>
                )) : (
                  <div className="admin-quick-item"><span className="label">No hashtags yet</span></div>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="admin-quick-card">
              <h3><Eye size={16} /> Recent Posts</h3>
              <div className="admin-quick-list">
                {stats?.recentPosts?.length > 0 ? stats.recentPosts.slice(0, 5).map(post => (
                  <div key={post.postId} className="admin-quick-item">
                    <Link to={`/post/${post.postId}`} className="label" style={{ color: 'var(--primary-400)', textDecoration: 'none' }}>
                      {post.content?.substring(0, 40) || 'Post'}...
                    </Link>
                    <span className="value" style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                )) : (
                  <div className="admin-quick-item"><span className="label">No posts yet</span></div>
                )}
              </div>
            </div>
          </div>

          {/* Broadcast */}
          <div className="admin-section">
            <div className="admin-section-header">
              <h2><Megaphone size={18} /> Broadcast Notification</h2>
            </div>
            <div className="admin-broadcast">
              <textarea
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Type a platform-wide announcement to all users..."
              />
              <Button
                icon={Send}
                loading={broadcastSending}
                disabled={!broadcastMessage.trim()}
                onClick={handleBroadcast}
              >
                Send Broadcast
              </Button>
            </div>
          </div>
        </>
      )}

      {/* ═════════════════════ USERS TAB ═════════════════════ */}
      {activeTab === 'users' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2><Users size={18} /> All Users ({filteredUsers.length})</h2>
            <div className="admin-search">
              <Search size={14} />
              <input
                type="text"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="admin-section-body">
            {filteredUsers.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.userId}>
                      <td>
                        <div className="admin-user-cell">
                          {user.profilePicUrl ? (
                            <img
                              className="admin-user-avatar"
                              src={user.profilePicUrl}
                              alt={user.fullName}
                            />
                          ) : (
                            <div className="admin-user-avatar">
                              {user.fullName?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                          )}
                          <div className="admin-user-details">
                            <span className="admin-user-name">{user.fullName}</span>
                            <span className="admin-user-handle">@{user.username}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {user.email}
                      </td>
                      <td>
                        <span className={`admin-badge role-${user.role?.toLowerCase() || 'user'}`}>
                          {user.role === 'ADMIN' && <Shield size={10} />}
                          {user.role || 'USER'}
                        </span>
                      </td>
                      <td>
                        <span className={`admin-badge status-${user.isActive ? 'active' : 'suspended'}`}>
                          {user.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {formatDate(user.createdAt)}
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button
                            className={`admin-action-btn ${user.isActive ? 'suspend' : 'reactivate'}`}
                            onClick={() => handleSuspendToggle(user)}
                          >
                            {user.isActive ? <><UserX size={12} /> Suspend</> : <><UserCheck size={12} /> Activate</>}
                          </button>
                          {user.role !== 'ADMIN' && (
                            <button
                              className="admin-action-btn delete"
                              onClick={() => handleDeleteUser(user)}
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="admin-empty">
                {userSearch ? `No users matching "${userSearch}"` : 'No users found'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═════════════════════ REPORTS TAB ═════════════════════ */}
      {activeTab === 'reports' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2><AlertTriangle size={18} /> Content Reports ({filteredReports.length})</h2>
            <div className="admin-filter-bar">
              <select value={reportFilter} onChange={(e) => setReportFilter(e.target.value)}>
                <option value="ALL">All Reports</option>
                <option value="POST">Post Reports</option>
                <option value="COMMENT">Comment Reports</option>
                <option value="USER">User Reports</option>
              </select>
            </div>
          </div>
          <div className="admin-section-body">
            {filteredReports.length > 0 ? filteredReports.map(report => (
              <div key={report.id} className="admin-report-item">
                <div className="admin-report-header">
                  <span className={`admin-badge type-${report.targetType?.toLowerCase()}`}>
                    {report.targetType}
                  </span>
                  <span className={`admin-badge status-${report.status?.toLowerCase()}`}>
                    {report.status}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
                    #{report.targetId}
                  </span>
                </div>
                <p className="admin-report-reason">{report.reason}</p>
                <div className="admin-report-meta">
                  <span>{formatDate(report.createdAt)}</span>
                  {report.reporter && (
                    <span>
                      By: <Link to={`/profile/${report.reporter.username}`}>@{report.reporter.username}</Link>
                    </span>
                  )}
                  {report.targetUser && (
                    <span>
                      Target: <Link to={`/profile/${report.targetUser.username}`}>@{report.targetUser.username}</Link>
                    </span>
                  )}
                  {report.targetType === 'POST' && (
                    <Link to={`/post/${report.targetId}`}>View Post</Link>
                  )}
                </div>
                {report.status === 'OPEN' && (
                  <div className="admin-actions" style={{ marginTop: '0.35rem' }}>
                    <button className="admin-action-btn resolve" onClick={() => handleResolveReport(report.id, 'remove')}>
                      <XCircle size={12} /> Remove Content
                    </button>
                    <button className="admin-action-btn dismiss" onClick={() => handleResolveReport(report.id, 'dismiss')}>
                      <CheckCircle size={12} /> Dismiss
                    </button>
                  </div>
                )}
              </div>
            )) : (
              <EmptyState
                icon={AlertTriangle}
                title="No reports"
                message={reportFilter === 'ALL' ? 'No content has been reported yet.' : `No ${reportFilter.toLowerCase()} reports found.`}
              />
            )}
          </div>
        </div>
      )}

      {/* ═════════════════════ PAYMENTS TAB ═════════════════════ */}
      {activeTab === 'payments' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <h2><CreditCard size={18} /> Payment Management ({payments.length})</h2>
          </div>
          <div className="admin-section-body">
            {payments.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Razorpay ID</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(payment => (
                    <tr key={payment.id}>
                      <td style={{ fontWeight: 600 }}>#{payment.id}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>User #{payment.userId}</td>
                      <td>
                        <span className="admin-badge type-post">
                          {payment.paymentType?.replaceAll('_', ' ')}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>₹{Number(payment.amount).toFixed(2)}</td>
                      <td>
                        <span className={`admin-badge status-${payment.status?.toLowerCase()}`}>
                          {payment.status === 'SUCCESS' && <CheckCircle size={10} />}
                          {payment.status === 'PENDING' && <Clock size={10} />}
                          {payment.status === 'FAILED' && <XCircle size={10} />}
                          {payment.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', fontFamily: 'monospace' }}>
                        {payment.razorpayPaymentId || '—'}
                      </td>
                      <td style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {formatDate(payment.createdAt)}
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button className="admin-action-btn success" onClick={() => handlePaymentStatus(payment.id, 'SUCCESS')}>
                            <CheckCircle size={11} /> Success
                          </button>
                          <button className="admin-action-btn fail" onClick={() => handlePaymentStatus(payment.id, 'FAILED')}>
                            <XCircle size={11} /> Failed
                          </button>
                          <button className="admin-action-btn pending-btn" onClick={() => handlePaymentStatus(payment.id, 'PENDING')}>
                            <Clock size={11} /> Pending
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState
                icon={CreditCard}
                title="No payments"
                message="No payment records found yet."
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
