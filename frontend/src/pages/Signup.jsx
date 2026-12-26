import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useApp} from '../context/AppContext.jsx';
import {validateEmail} from '../utils/formatters.js';

export default function Signup() {
  const {signup} = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'seeker',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({...prev, [field]: value}));
    if (errors[field]) setErrors((prev) => ({...prev, [field]: ''}));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitError('');
    const nextErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Full name is required.';
    }
    if (!validateEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const result = signup({
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
    });
    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    navigate(result.user.role === 'recruiter' ? '/recruiter' : '/applications', {replace: true});
  };

  return (
    <div className="jp-auth-shell">
      <div className="jp-auth-card">
        <div className="mb-4">
          <h1 style={{fontSize: '26px', fontWeight: 800, marginBottom: '6px'}}>Create your account</h1>
          <p style={{color: 'var(--jp-text-muted)', fontSize: '14px', margin: 0}}>
            Join as a job seeker or recruiter to get started.
          </p>
        </div>

        {submitError && (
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
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <span className="jp-form-label">Account type</span>
            <div className="jp-segmented w-100" style={{display: 'grid', gridTemplateColumns: '1fr 1fr'}}>
              <button
                type="button"
                className={`jp-seg-btn${form.role === 'seeker' ? ' active' : ''}`}
                onClick={() => handleChange('role', 'seeker')}
              >
                Job Seeker
              </button>
              <button
                type="button"
                className={`jp-seg-btn${form.role === 'recruiter' ? ' active' : ''}`}
                onClick={() => handleChange('role', 'recruiter')}
              >
                Recruiter
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="signup-name" className="jp-form-label">Full name</label>
            <input
              id="signup-name"
              type="text"
              className={`jp-input${errors.name ? ' jp-input-error' : ''}`}
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Alex Morgan"
            />
            {errors.name && <div className="jp-field-error">{errors.name}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="signup-email" className="jp-form-label">Email address</label>
            <input
              id="signup-email"
              type="email"
              className={`jp-input${errors.email ? ' jp-input-error' : ''}`}
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="alex@example.com"
            />
            {errors.email && <div className="jp-field-error">{errors.email}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="signup-password" className="jp-form-label">Password</label>
            <input
              id="signup-password"
              type="password"
              className={`jp-input${errors.password ? ' jp-input-error' : ''}`}
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Minimum 6 characters"
            />
            {errors.password && <div className="jp-field-error">{errors.password}</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="signup-confirm" className="jp-form-label">Confirm password</label>
            <input
              id="signup-confirm"
              type="password"
              className={`jp-input${errors.confirmPassword ? ' jp-input-error' : ''}`}
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Repeat your password"
            />
            {errors.confirmPassword && <div className="jp-field-error">{errors.confirmPassword}</div>}
          </div>

          <button type="submit" className="btn-jp-primary w-100">
            Create Account
          </button>
        </form>

        <p style={{fontSize: '13.5px', color: 'var(--jp-text-muted)', marginTop: '24px', marginBottom: 0, textAlign: 'center'}}>
          Already have an account? <Link to="/login" style={{fontWeight: 600}}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
