import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, AtSign, ArrowRight, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from '../../components/common/Toast';
import Button from '../../components/common/Button';
import './Auth.css';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const { register, loginOAuth } = useAuth();
  const navigate = useNavigate();
  const googleButtonRef = useRef(null);
  const googleInitializedRef = useRef(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleButtonRef.current) return undefined;

    let cancelled = false;

    const handleGoogleCredential = async (response) => {
      if (!response?.credential) {
        toast('Google sign-up did not return a credential', 'error');
        return;
      }

      setLoading(true);
      try {
        await loginOAuth('Google', { credential: response.credential });
        toast('Signed up with Google!', 'success');
        navigate('/');
      } catch (err) {
        toast(err.message || 'Google sign-up failed', 'error');
      } finally {
        setLoading(false);
      }
    };

    const initializeGoogle = () => {
      if (cancelled || !window.google?.accounts?.id || googleInitializedRef.current) return;

      googleInitializedRef.current = true;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
      });
      googleButtonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signup_with',
        width: 220,
      });
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else {
      const existingScript = document.querySelector('script[data-google-gsi="true"]');
      if (existingScript) {
        existingScript.addEventListener('load', initializeGoogle, { once: true });
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.dataset.googleGsi = 'true';
        script.addEventListener('load', initializeGoogle, { once: true });
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [loginOAuth, navigate]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, fullName, email, password } = formData;
    
    if (!username || !fullName || !email || !password) {
      toast('Please fill in all fields', 'error');
      return;
    }

    if (password.length < 6) {
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    
    setLoading(true);
    try {
      await register({ username, email, password, fullName });
      toast('Account created successfully!', 'success');
      navigate('/');
    } catch (err) {
      toast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const len = formData.password.length;
    if (len === 0) return 0;
    if (len < 6) return 1;
    if (len < 10) return 2;
    return 3;
  };

  const strength = getPasswordStrength();
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['var(--neutral-600)', 'var(--danger-500)', 'var(--warning-500)', 'var(--success-500)'];

  return (
    <div className="auth-container">
      <div className="auth-card glass-strong animate-scale-in">
        <div className="auth-header">
          <div className="auth-logo">
            <div className="logo-circle gradient-bg"></div>
            <h2>ConnectSphere</h2>
          </div>
          <h1>Create an account</h1>
          <p>Join the community and share your moments</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input
                id="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <div className="input-with-icon">
              <AtSign size={18} className="input-icon" />
              <input
                id="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                placeholder="johndoe"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>
            {formData.password.length > 0 && (
              <div className="password-strength">
                <div className="strength-bars">
                  {[1, 2, 3].map(level => (
                    <div 
                      key={level} 
                      className="strength-bar"
                      style={{ 
                        backgroundColor: strength >= level ? strengthColors[strength] : 'var(--neutral-800)' 
                      }}
                    />
                  ))}
                </div>
                <span style={{ color: strengthColors[strength] }}>
                  {strengthLabels[strength]}
                </span>
              </div>
            )}
          </div>

          <div className="terms-checkbox">
            <input type="checkbox" id="terms" required />
            <label htmlFor="terms">
              I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
            </label>
          </div>

          <Button type="submit" fullWidth loading={loading} iconRight={ArrowRight}>
            Create Account
          </Button>
        </form>

        <div className="auth-divider">
          <span>Or sign up with</span>
        </div>

        <div className="oauth-buttons" style={{ justifyContent: 'center' }}>
          {GOOGLE_CLIENT_ID ? (
            <div ref={googleButtonRef} className="google-auth-button" aria-label="Sign up with Google" />
          ) : (
            <Button variant="secondary" icon={Globe} onClick={() => toast('Set VITE_GOOGLE_CLIENT_ID to enable Google sign-up', 'info')} disabled={loading}>
              Google
            </Button>
          )}
        </div>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
