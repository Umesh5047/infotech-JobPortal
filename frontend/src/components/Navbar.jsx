import {useState, useRef, useEffect} from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {
  Briefcase,
  Moon,
  Sun,
  Menu,
  X,
  User,
  Bookmark,
  FileText,
  LayoutDashboard,
  LogOut,
  Shield,
  ChevronDown,
} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import {getInitials} from '../utils/formatters.js';

export default function Navbar() {
  const {currentUser, theme, toggleTheme, logout} = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  const dashboardPath =
    currentUser?.role === 'recruiter'
      ? '/recruiter'
      : currentUser?.role === 'admin'
        ? '/admin'
        : '/applications';

  const navItems = [
    {to: '/jobs', label: 'Jobs'},
    {to: '/company/comp-1', label: 'Companies'},
    {to: '/saved', label: 'Saved'},
    {
      to: dashboardPath,
      label:
        currentUser?.role === 'recruiter'
          ? 'Recruiter'
          : currentUser?.role === 'admin'
            ? 'Admin'
            : 'Applications',
    },
  ];

  return (
    <>
      <header className="jp-navbar">
        <div className="jp-navbar-inner">
          {/* Zone 1: Brand Wordmark */}
          <Link to="/" className="jp-brand" onClick={() => setMobileOpen(false)}>
            <span className="jp-brand-mark" aria-hidden="true">
              <Briefcase size={15} strokeWidth={2.5} />
            </span>
            <span>JobPortal</span>
          </Link>

          {/* Zone 2: Primary Nav Links */}
          <nav className="jp-nav-links d-none d-md-flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({isActive}) => `jp-nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Theme + Primary Action / Account */}
          <div className="jp-nav-actions">
            <button
              type="button"
              className="jp-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            {currentUser ? (
              <div className="jp-account-menu d-none d-md-block" ref={menuRef}>
                <button
                  type="button"
                  className="jp-avatar-btn"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="jp-avatar-img"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="jp-avatar-initials">{getInitials(currentUser.name)}</span>
                  )}
                  <span style={{maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} />
                </button>

                {menuOpen && (
                  <div className="jp-dropdown" role="menu">
                    <div className="jp-dropdown-header">
                      <div style={{fontWeight: 700, fontSize: '13.5px'}}>{currentUser.name}</div>
                      <div style={{fontSize: '12px', color: 'var(--jp-text-muted)'}}>
                        {currentUser.email}
                      </div>
                    </div>

                    <Link
                      to="/profile"
                      className="jp-dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <User size={15} /> Profile
                    </Link>

                    {currentUser.role === 'seeker' && (
                      <>
                        <Link
                          to="/applications"
                          className="jp-dropdown-item"
                          onClick={() => setMenuOpen(false)}
                        >
                          <FileText size={15} /> My Applications
                        </Link>
                        <Link
                          to="/saved"
                          className="jp-dropdown-item"
                          onClick={() => setMenuOpen(false)}
                        >
                          <Bookmark size={15} /> Saved Jobs
                        </Link>
                      </>
                    )}

                    {currentUser.role === 'recruiter' && (
                      <>
                        <Link
                          to="/recruiter"
                          className="jp-dropdown-item"
                          onClick={() => setMenuOpen(false)}
                        >
                          <LayoutDashboard size={15} /> Recruiter Dashboard
                        </Link>
                        <Link
                          to="/manage-jobs"
                          className="jp-dropdown-item"
                          onClick={() => setMenuOpen(false)}
                        >
                          <Briefcase size={15} /> Manage Jobs
                        </Link>
                      </>
                    )}

                    {currentUser.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="jp-dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        <Shield size={15} /> Admin Dashboard
                      </Link>
                    )}

                    <button type="button" className="jp-dropdown-item danger" onClick={handleLogout}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-jp-primary d-none d-md-inline-flex">
                Sign In
              </Link>
            )}

            <button
              type="button"
              className="jp-icon-btn d-md-none"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="jp-mobile-drawer d-md-none">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="jp-mobile-link"
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {currentUser ? (
            <>
              <Link
                to="/profile"
                className="jp-mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                Profile
              </Link>
              {currentUser.role === 'recruiter' && (
                <Link
                  to="/manage-jobs"
                  className="jp-mobile-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Manage Jobs
                </Link>
              )}
              <button
                type="button"
                className="btn-jp-danger mt-3"
                style={{width: '100%'}}
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="d-flex flex-column gap-2 mt-3">
              <Link
                to="/login"
                className="btn-jp-primary"
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="btn-jp-secondary"
                onClick={() => setMobileOpen(false)}
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
