import {Link} from 'react-router-dom';
import {Briefcase} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';

export default function Footer() {
  const {resetDemoData} = useApp();

  return (
    <footer className="jp-footer">
      <div className="jp-container">
        <div className="jp-footer-grid">
          <div>
            <Link to="/" className="jp-brand mb-3 d-inline-flex">
              <span className="jp-brand-mark" aria-hidden="true">
                <Briefcase size={15} strokeWidth={2.5} />
              </span>
              <span>JobPortal</span>
            </Link>
            <p style={{color: 'var(--jp-text-muted)', fontSize: '14px', maxWidth: '34ch', margin: 0}}>
              Connecting software engineers, designers, and data specialists with transparent roles
              and direct hiring teams.
            </p>
          </div>

          <div>
            <div className="jp-footer-heading">Candidates</div>
            <ul className="jp-footer-links">
              <li><Link to="/jobs">Browse Jobs</Link></li>
              <li><Link to="/saved">Saved Jobs</Link></li>
              <li><Link to="/applications">My Applications</Link></li>
              <li><Link to="/profile">Career Profile</Link></li>
            </ul>
          </div>

          <div>
            <div className="jp-footer-heading">Employers</div>
            <ul className="jp-footer-links">
              <li><Link to="/recruiter">Recruiter Dashboard</Link></li>
              <li><Link to="/manage-jobs">Post &amp; Manage Jobs</Link></li>
              <li><Link to="/company/comp-1">Company Profiles</Link></li>
              <li><Link to="/admin">Admin Overview</Link></li>
            </ul>
          </div>

          <div>
            <div className="jp-footer-heading">Account</div>
            <ul className="jp-footer-links">
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li>
                <button
                  type="button"
                  onClick={resetDemoData}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'var(--jp-text-muted)',
                    fontSize: '13.5px',
                    cursor: 'pointer',
                  }}
                >
                  Reset Sample Data
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="jp-footer-bottom">
          <span>© 2026 JobPortal. All rights reserved.</span>
          <span>Browser-persisted demo workspace</span>
        </div>
      </div>
    </footer>
  );
}
