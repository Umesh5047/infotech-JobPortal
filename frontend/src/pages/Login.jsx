import {useState} from 'react';
import {Link, useNavigate, useLocation} from 'react-router-dom';
import {useApp} from '../context/AppContext.jsx';
import {validateEmail} from '../utils/formatters.js';
import Modal from '../components/Modal.jsx';

export default function Login() {
  const {login, demoLogin, notify} = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const routeByRole = (user) => {
    if (redirectTo) return navigate(redirectTo, {replace: true});
    if (user.role === 'recruiter') return navigate('/recruiter', {replace: true});
    if (user.role === 'admin') return navigate('/admin', {replace: true});
    return navigate('/applications', {replace: true});
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Please enter your password (minimum 6 characters).');
      return;
    }
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    routeByRole(result.user);
  };

  const handleDemo = (role) => {
    const result = demoLogin(role);
    if (result.ok) routeByRole(result.user);
  };

  const handleResetPassword = (event) => {
    event.preventDefault();
    if (!validateEmail(resetEmail)) {
      notify('Enter a valid email address to send reset instructions.', 'error');
      return;
    }
    notify(`Demo password reset link sent to ${resetEmail}.`, 'success');
    setResetOpen(false);
    setResetEmail('');
  };

  return (
    <div className="jp-auth-shell">
      <div className="jp-auth-card">
        <div className="mb-4">
          <h1 style={{fontSize: '26px', fontWeight: 800, marginBottom: '6px'}}>Sign in to JobPortal</h1>
          <p style={{color: 'var(--jp-text-muted)', fontSize: '14px', margin: 0}}>
            Access your saved roles, applications, or recruiter workspace.
          </p>
        </div>

        {error && (
          <div
            className="mb-3 p-3"
            role="alert"
            style={{
              backgroundColor: 'var(--jp-danger-soft)',
              color: 'var(--jp-danger)',
              borderRadius: 'var(--jp-radius-sm)',
              fontSize: '13.5px',
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="login-email" className="jp-form-label">Email address</label>
            <input
              id="login-email"
              type="email"
              className="jp-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              autoComplete="email"
            />
          </div>

          <div className="mb-3">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label htmlFor="login-password" className="jp-form-label m-0">Password</label>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: 'var(--jp-primary)',
                  cursor: 'pointer',
                }}
              >
                Forgot password?
              </button>
            </div>
            <input
              id="login-password"
              type="password"
              className="jp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <label className="jp-filter-option mb-4">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember me on this device</span>
          </label>

          <button type="submit" className="btn-jp-primary w-100">
            Sign In
          </button>
        </form>

        <div className="mt-4 pt-4" style={{borderTop: '1px solid var(--jp-border)'}}>
          <div
            style={{
              fontSize: '12.5px',
              fontWeight: 600,
              color: 'var(--jp-text-muted)',
              marginBottom: '10px',
            }}
          >
            Quick demo login
          </div>
          <div className="jp-demo-grid">
            <button type="button" className="jp-demo-btn" onClick={() => handleDemo('seeker')}>
              Job Seeker
            </button>
            <button type="button" className="jp-demo-btn" onClick={() => handleDemo('recruiter')}>
              Recruiter
            </button>
            <button type="button" className="jp-demo-btn" onClick={() => handleDemo('admin')}>
              Admin
            </button>
          </div>
          <div style={{fontSize: '12px', color: 'var(--jp-text-muted)', marginTop: '10px'}}>
            Demo credentials use password <span className="font-mono-num">password123</span>.
          </div>
        </div>

        <p style={{fontSize: '13.5px', color: 'var(--jp-text-muted)', marginTop: '24px', marginBottom: 0, textAlign: 'center'}}>
          New to JobPortal? <Link to="/signup" style={{fontWeight: 600}}>Create an account</Link>
        </p>
      </div>

      <Modal
        isOpen={resetOpen}
        title="Reset password"
        onClose={() => setResetOpen(false)}
        footer={
          <>
            <button type="button" className="btn-jp-secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn-jp-primary" onClick={handleResetPassword}>
              Send Reset Link
            </button>
          </>
        }
      >
        <p style={{fontSize: '14px', color: 'var(--jp-text-secondary)'}}>
          Enter your email address and we will simulate sending password recovery instructions.
        </p>
        <label htmlFor="reset-email" className="jp-form-label">Email address</label>
        <input
          id="reset-email"
          type="email"
          className="jp-input"
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </Modal>
    </div>
  );
}
