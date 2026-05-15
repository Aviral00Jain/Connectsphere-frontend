import { useState } from 'react';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { authService } from '../../api/authService';
import { toast } from '../../components/common/Toast';
import Button from '../../components/common/Button';
import './Auth.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !newPassword || !confirmPassword) {
      toast('Please fill in all fields', 'error');
      return;
    }

    if (newPassword.length < 6) {
      toast('New password must be at least 6 characters', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(email, newPassword);
      toast('Password reset successfully. Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      toast(err.message || 'Failed to reset password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-strong animate-scale-in">
        <div className="auth-header">
          <div className="auth-logo">
            <div className="logo-circle gradient-bg"></div>
            <h2>ConnectSphere</h2>
          </div>
          <h1>Reset password</h1>
          <p>Set a new password for your account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter your new password"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
              />
            </div>
          </div>

          <Button type="submit" fullWidth loading={loading} iconRight={ArrowRight}>
            Reset Password
          </Button>
        </form>

        <p className="auth-footer">
          Remembered your password? <RouterLink to="/login">Back to sign in</RouterLink>
        </p>
      </div>
    </div>
  );
}
