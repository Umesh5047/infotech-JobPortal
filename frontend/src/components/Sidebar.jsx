import {NavLink} from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Bookmark,
  User,
  Building2,
  Shield,
} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import {getInitials} from '../utils/formatters.js';

export default function Sidebar({role = 'seeker'}) {
  const {currentUser} = useApp();

  const seekerLinks = [
    {to: '/applications', label: 'Dashboard & Applications', icon: FileText},
    {to: '/saved', label: 'Saved Jobs', icon: Bookmark},
    {to: '/jobs', label: 'Browse Jobs', icon: Briefcase},
    {to: '/profile', label: 'My Profile', icon: User},
  ];

  const recruiterLinks = [
    {to: '/recruiter', label: 'Overview', icon: LayoutDashboard},
    {to: '/manage-jobs', label: 'Manage Jobs', icon: Briefcase},
    {
      to: `/company/${currentUser?.companyId || 'comp-1'}`,
      label: 'Company Profile',
      icon: Building2,
    },
    {to: '/profile', label: 'Account Profile', icon: User},
  ];

  const adminLinks = [
    {to: '/admin', label: 'Admin Overview', icon: Shield},
    {to: '/manage-jobs', label: 'All Job Postings', icon: Briefcase},
    {to: '/recruiter', label: 'Recruiter View', icon: LayoutDashboard},
    {to: '/profile', label: 'Account Profile', icon: User},
  ];

  const links =
    role === 'recruiter' ? recruiterLinks : role === 'admin' ? adminLinks : seekerLinks;

  const displayName = currentUser?.name || 'Guest Workspace';
  const roleLabel =
    currentUser?.role === 'recruiter'
      ? 'Recruiter Account'
      : currentUser?.role === 'admin'
        ? 'Administrator'
        : 'Job Seeker';

  return (
    <aside className="jp-sidebar" aria-label="Workspace navigation">
      <div className="jp-sidebar-profile">
        {currentUser?.avatar ? (
          <img
            src={currentUser.avatar}
            alt={displayName}
            className="jp-avatar-img"
            style={{width: '40px', height: '40px'}}
            referrerPolicy="no-referrer"
          />
        ) : (
          <span
            className="jp-avatar-initials"
            style={{width: '40px', height: '40px', fontSize: '14px'}}
          >
            {getInitials(displayName)}
          </span>
        )}
        <div style={{minWidth: 0}}>
          <div
            style={{
              fontWeight: 700,
              fontSize: '14px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {displayName}
          </div>
          <div style={{fontSize: '12px', color: 'var(--jp-text-muted)'}}>{roleLabel}</div>
        </div>
      </div>

      <nav className="jp-sidebar-nav">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({isActive}) => `jp-sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
