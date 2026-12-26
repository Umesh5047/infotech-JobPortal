import {useMemo, useState} from 'react';
import {Users, Briefcase, FileText, Building2, Trash2} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {useApp} from '../context/AppContext.jsx';
import Sidebar from '../components/Sidebar.jsx';
import {JOB_CATEGORIES} from '../data/initialData.js';
import {formatDate} from '../utils/formatters.js';

export default function AdminDashboard() {
  const {
    users,
    jobs,
    companies,
    applications,
    activities,
    deleteUserByAdmin,
    deleteJob,
    toggleJobStatus,
  } = useApp();
  const [roleFilter, setRoleFilter] = useState('All');

  const recruiterCount = users.filter((u) => u.role === 'recruiter').length;
  const seekerCount = users.filter((u) => u.role === 'seeker').length;

  const jobsByCategory = useMemo(
    () =>
      JOB_CATEGORIES.map((cat) => ({
        name: cat.split(' ')[0],
        jobs: jobs.filter((j) => j.category === cat).length,
      })),
    [jobs]
  );

  const visibleUsers = roleFilter === 'All' ? users : users.filter((u) => u.role === roleFilter);

  return (
    <div className="jp-dash-shell">
      <Sidebar role="admin" />

      <div className="jp-dash-main">
        <div className="mb-4">
          <h1 className="jp-page-title">Admin Dashboard</h1>
          <p className="jp-page-subtitle">
            Overview of users, employers, active job postings, and recent platform activity.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="jp-kpi-grid">
          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Total Users</span>
              <Users size={16} />
            </div>
            <div className="jp-kpi-value">{users.length}</div>
            <div className="jp-kpi-meta">{seekerCount} seekers · {recruiterCount} recruiters</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Companies</span>
              <Building2 size={16} />
            </div>
            <div className="jp-kpi-value">{companies.length}</div>
            <div className="jp-kpi-meta">Registered employers</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Total Job Postings</span>
              <Briefcase size={16} />
            </div>
            <div className="jp-kpi-value">{jobs.length}</div>
            <div className="jp-kpi-meta">
              {jobs.filter((j) => j.status === 'Active').length} active listings
            </div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Applications</span>
              <FileText size={16} />
            </div>
            <div className="jp-kpi-value">{applications.length}</div>
            <div className="jp-kpi-meta">Total candidate submissions</div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-7">
            <div className="jp-panel h-100">
              <div className="jp-panel-header">
                <h2 className="jp-panel-title">Jobs by Category</h2>
              </div>
              <div className="jp-panel-body">
                <div className="jp-chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={jobsByCategory} margin={{top: 8, right: 12, left: -18, bottom: 0}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--jp-border)" vertical={false} />
                      <XAxis dataKey="name" tick={{fill: 'var(--jp-text-muted)', fontSize: 11.5}} />
                      <YAxis allowDecimals={false} tick={{fill: 'var(--jp-text-muted)', fontSize: 12}} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--jp-surface)',
                          border: '1px solid var(--jp-border)',
                          borderRadius: '8px',
                          color: 'var(--jp-text)',
                        }}
                      />
                      <Bar dataKey="jobs" fill="var(--jp-accent)" radius={[5, 5, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="jp-panel h-100">
              <div className="jp-panel-header">
                <h2 className="jp-panel-title">Recent Activity</h2>
              </div>
              <div className="jp-panel-body">
                {activities.slice(0, 6).map((act) => (
                  <div key={act.id} className="jp-activity-row">
                    <span style={{color: 'var(--jp-text-secondary)'}}>{act.text}</span>
                    <span
                      className="tabular-nums"
                      style={{fontSize: '12px', color: 'var(--jp-text-muted)', whiteSpace: 'nowrap'}}
                    >
                      {formatDate(act.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="jp-panel mb-4">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">Registered Users ({visibleUsers.length})</h2>
            <div className="jp-segmented">
              {['All', 'seeker', 'recruiter', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`jp-seg-btn${roleFilter === r ? ' active' : ''}`}
                  onClick={() => setRoleFilter(r)}
                >
                  {r === 'All' ? 'All' : r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="jp-table-wrap">
            <table className="jp-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((user) => (
                  <tr key={user.id}>
                    <td style={{fontWeight: 600, color: 'var(--jp-text)'}}>{user.name}</td>
                    <td>{user.email}</td>
                    <td style={{textTransform: 'capitalize'}}>{user.role}</td>
                    <td className="tabular-nums">{formatDate(user.createdAt)}</td>
                    <td className="num">
                      <button
                        type="button"
                        className="btn-jp-ghost"
                        style={{color: 'var(--jp-danger)'}}
                        onClick={() => deleteUserByAdmin(user.id)}
                        aria-label={`Remove ${user.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Job Postings Moderation Table */}
        <div className="jp-panel">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">Job Postings Moderation ({jobs.length})</h2>
          </div>
          <div className="jp-table-wrap">
            <table className="jp-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Company</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.slice(0, 10).map((job) => (
                  <tr key={job.id}>
                    <td style={{fontWeight: 600, color: 'var(--jp-text)'}}>{job.title}</td>
                    <td>{job.companyName}</td>
                    <td>{job.category}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleJobStatus(job.id)}
                        className={`jp-status-text ${job.status === 'Active' ? 'jp-status-accepted' : 'jp-status-rejected'}`}
                        style={{background: 'none', border: 'none', padding: 0, cursor: 'pointer'}}
                      >
                        {job.status}
                      </button>
                    </td>
                    <td className="num">
                      <button
                        type="button"
                        className="btn-jp-ghost"
                        style={{color: 'var(--jp-danger)'}}
                        onClick={() => deleteJob(job.id)}
                        aria-label={`Delete ${job.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
