import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Mail, Lock, Link, Globe, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from '../../components/common/Toast';
import Button from '../../components/common/Button';
import './Auth.css';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginOAuth } = useAuth();
  const navigate = useNavigate();
  const googleButtonRef = useRef(null);
  const googleInitializedRef = useRef(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleButtonRef.current) return undefined;

    let cancelled = false;

    const handleGoogleCredential = async (response) => {
      if (!response?.credential) {
        toast('Google login did not return a credential', 'error');
        return;
      }

      setLoading(true);
      try {
        await loginOAuth('Google', { credential: response.credential });
        toast('Signed in with Google', 'success');
        navigate('/');
      } catch (err) {
        toast(err.message || 'Google login failed', 'error');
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
        text: 'signin_with',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast('Please enter email and password', 'error');
      return;
    }
    
    setLoading(true);
    try {
      await login(email, password);
      toast('Welcome back!', 'success');
      navigate('/');
    } catch (err) {
      toast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubLogin = () => {
    if (!GITHUB_CLIENT_ID) {
      toast('Set VITE_GITHUB_CLIENT_ID to enable GitHub login', 'info');
      return;
    }

    const redirectUri = `${window.location.origin}/auth/github/callback`;
    const state = crypto.randomUUID();
    sessionStorage.setItem('cs_github_oauth_state', state);

    const url = new URL('https://github.com/login/oauth/authorize');
    url.searchParams.set('client_id', GITHUB_CLIENT_ID);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('scope', 'read:user user:email');
    url.searchParams.set('state', state);
    window.location.href = url.toString();
  };

  const handleDemoLogin = (type) => {
    if (type === 'Admin') {
      setEmail('admin@connectsphere.com');
      setPassword('admin123');
      toast('Admin credentials filled — click Sign In', 'info');
    } else {
      toast('Register a new account or use the admin credentials', 'info');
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
          <h1>Welcome back</h1>
          <p>Sign in to your account to continue</p>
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
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <RouterLink to="/forgot-password" className="forgot-link">Forgot password?</RouterLink>
            </div>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <Button type="submit" fullWidth loading={loading} iconRight={ArrowRight}>
            Sign In
          </Button>
        </form>

        <div className="auth-divider">
          <span>Or continue with</span>
        </div>

          <div className="oauth-buttons">
            <Button variant="secondary" icon={Link} onClick={handleGitHubLogin} disabled={loading}>
              GitHub
            </Button>
          {GOOGLE_CLIENT_ID ? (
            <div ref={googleButtonRef} className="google-auth-button" aria-label="Sign in with Google" />
          ) : (
            <Button variant="secondary" icon={Globe} onClick={() => toast('Set VITE_GOOGLE_CLIENT_ID to enable Google login', 'info')} disabled={loading}>
              Google
            </Button>
          )}
        </div>

        <div className="demo-hint">
          <p>Quick login:</p>
          <div className="demo-buttons">
            <button type="button" onClick={() => handleDemoLogin('User')}>User</button>
            <button type="button" onClick={() => handleDemoLogin('Admin')}>Admin</button>
          </div>
          <p>Or use the email and password from an account you registered.</p>
        </div>

        <p className="auth-footer">
          Don't have an account? <RouterLink to="/register">Sign up</RouterLink>
        </p>
      </div>
    </div>
  );
}
