import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import { toast } from '../../components/common/Toast';

export default function GitHubCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginOAuth } = useAuth();

  useEffect(() => {
    async function finishGitHubLogin() {
      const code = params.get('code');
      const error = params.get('error');

      if (error) {
        toast('GitHub login was cancelled or denied', 'error');
        navigate('/login');
        return;
      }

      if (!code) {
        toast('GitHub login did not return an authorization code', 'error');
        navigate('/login');
        return;
      }

      try {
        await loginOAuth('GitHub', {
          code,
          redirectUri: `${window.location.origin}/auth/github/callback`,
        });
        toast('Signed in with GitHub', 'success');
        navigate('/');
      } catch (err) {
        toast(err.message || 'GitHub login failed', 'error');
        navigate('/login');
      }
    }

    finishGitHubLogin();
  }, [loginOAuth, navigate, params]);

  return (
    <div className="auth-container">
      <div className="auth-card glass-strong animate-scale-in" style={{ alignItems: 'center' }}>
        <Loader size="lg" />
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Finishing your GitHub sign-in...
        </p>
      </div>
    </div>
  );
}
