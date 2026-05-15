import { useEffect, useState } from 'react';
import { Camera, KeyRound, Save, ShieldAlert, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/authService';
import Button from '../../components/common/Button';
import { toast } from '../../components/common/Toast';
import './SettingsPage.css';

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    username: '',
    email: '',
    bio: '',
    profilePicUrl: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setProfileForm({
      fullName: user.fullName || '',
      username: user.username || '',
      email: user.email || '',
      bio: user.bio || '',
      profilePicUrl: user.profilePicUrl || '',
    });
  }, [user]);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setSavingProfile(true);

    try {
      const updated = await updateProfile(profileForm);
      toast('Profile updated successfully', 'success');
      navigate(`/profile/${updated.username}`);
    } catch (error) {
      toast(error.message || 'Unable to update profile right now', 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast('New password and confirm password do not match', 'error');
      return;
    }

    setSavingPassword(true);

    try {
      await authService.changePassword(
        user.userId,
        passwordForm.currentPassword,
        passwordForm.newPassword,
      );

      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      toast('Password changed successfully', 'success');
    } catch (error) {
      toast(error.message || 'Unable to change password right now', 'error');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleDeactivate() {
    const confirmed = window.confirm('Deactivate your account now? You will be logged out immediately.');
    if (!confirmed) {
      return;
    }

    setDeactivating(true);

    try {
      await authService.deactivateAccount();
      toast('Your account has been deactivated', 'success');
      navigate('/login');
    } catch (error) {
      toast(error.message || 'Unable to deactivate account right now', 'error');
    } finally {
      setDeactivating(false);
    }
  }

  return (
    <div className="settings-page animate-fade-in-up">
      <section className="settings-hero glass-strong">
        <p className="settings-kicker">Account Settings</p>
        <h1>Manage your profile, password, and account status</h1>
        <p className="settings-subtitle">
          Keep your public profile current and secure the account people use to find you on ConnectSphere.
        </p>
      </section>

      <section className="settings-card glass">
        <div className="settings-card-header">
          <UserRound size={18} />
          <div>
            <h2>Profile Details</h2>
            <p>These details appear across your profile and posts.</p>
          </div>
        </div>

        <form className="settings-form" onSubmit={handleProfileSubmit}>
          <div className="settings-grid">
            <label className="settings-field">
              <span>Full Name</span>
              <input
                value={profileForm.fullName}
                onChange={(event) => setProfileForm(prev => ({ ...prev, fullName: event.target.value }))}
                required
              />
            </label>

            <label className="settings-field">
              <span>Username</span>
              <input
                value={profileForm.username}
                onChange={(event) => setProfileForm(prev => ({ ...prev, username: event.target.value }))}
                required
              />
            </label>
          </div>

          <label className="settings-field">
            <span>Email</span>
            <input
              type="email"
              value={profileForm.email}
              onChange={(event) => setProfileForm(prev => ({ ...prev, email: event.target.value }))}
              required
            />
          </label>

          <label className="settings-field">
            <span>Bio</span>
            <textarea
              rows="4"
              value={profileForm.bio}
              onChange={(event) => setProfileForm(prev => ({ ...prev, bio: event.target.value }))}
              placeholder="Tell people a little about yourself."
            />
          </label>

          <label className="settings-field">
            <span className="settings-label-icon"><Camera size={16} /> Profile Image URL</span>
            <input
              value={profileForm.profilePicUrl}
              onChange={(event) => setProfileForm(prev => ({ ...prev, profilePicUrl: event.target.value }))}
              placeholder="https://example.com/avatar.png"
            />
          </label>

          <div className="settings-actions">
            <Button type="submit" icon={Save} loading={savingProfile}>
              Save Profile
            </Button>
          </div>
        </form>
      </section>

      <section className="settings-card glass">
        <div className="settings-card-header">
          <KeyRound size={18} />
          <div>
            <h2>Password</h2>
            <p>Use a strong password that you do not reuse elsewhere.</p>
          </div>
        </div>

        <form className="settings-form" onSubmit={handlePasswordSubmit}>
          <label className="settings-field">
            <span>Current Password</span>
            <input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(event) => setPasswordForm(prev => ({ ...prev, currentPassword: event.target.value }))}
              required
            />
          </label>

          <div className="settings-grid">
            <label className="settings-field">
              <span>New Password</span>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm(prev => ({ ...prev, newPassword: event.target.value }))}
                required
              />
            </label>

            <label className="settings-field">
              <span>Confirm New Password</span>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm(prev => ({ ...prev, confirmPassword: event.target.value }))}
                required
              />
            </label>
          </div>

          <div className="settings-actions">
            <Button type="submit" variant="secondary" icon={KeyRound} loading={savingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </section>

      <section className="settings-card settings-card-danger glass">
        <div className="settings-card-header">
          <ShieldAlert size={18} />
          <div>
            <h2>Deactivate Account</h2>
            <p>Deactivate your account if you want to pause access without deleting backend records.</p>
          </div>
        </div>

        <div className="settings-danger-copy">
          <p>
            After deactivation you will be signed out and your account will stop working until it is reactivated from the backend.
          </p>
        </div>

        <div className="settings-actions">
          <Button variant="danger" onClick={handleDeactivate} loading={deactivating}>
            Deactivate Account
          </Button>
        </div>
      </section>
    </div>
  );
}
