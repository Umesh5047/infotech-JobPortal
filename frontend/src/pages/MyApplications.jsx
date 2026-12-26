import {useState, useMemo} from 'react';
import {Link} from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  Bookmark,
  Briefcase,
} from 'lucide-react';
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
import ApplicationCard from '../components/ApplicationCard.jsx';
import JobCard from '../components/JobCard.jsx';
import Modal from '../components/Modal.jsx';
import {APPLICATION_STATUSES} from '../data/initialData.js';
import {formatDate, getStatusClass} from '../utils/formatters.js';

export default function MyApplications() {
  const {currentUser, applications, jobs, savedJobIds, withdrawApplication} = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);
  const [withdrawTarget, setWithdrawTarget] = useState(null);

  // Show current user's applications (or default seeker sample view for guests exploring)
  const myApps = useMemo(() => {
    if (currentUser) {
      return applications.filter(
        (a) => a.userId === currentUser.id || a.email.toLowerCase() === currentUser.email.toLowerCase()
      );
    }
    return applications.filter((a) => a.userId === 'user-seeker-1');
  }, [applications, currentUser]);

  const counts = useMemo(() => {
    const pending = myApps.filter((a) => a.status === 'Applied' || a.status === 'Under Review').length;
    const shortlisted = myApps.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview' || a.status === 'Accepted').length;
    const rejected = myApps.filter((a) => a.status === 'Rejected').length;
    return {
      total: myApps.length,
      pending,
      shortlisted,
      rejected,
      saved: savedJobIds.length,
    };
  }, [myApps, savedJobIds]);

  const chartData = useMemo(
    () =>
      APPLICATION_STATUSES.map((status) => ({
        status: status === 'Under Review' ? 'Review' : status,
        count: myApps.filter((a) => a.status === status).length,
      })),
    [myApps]
  );

  const visibleApps =
    statusFilter === 'All' ? myApps : myApps.filter((a) => a.status === statusFilter);

  const recommendedJobs = useMemo(() => {
    const appliedIds = new Set(myApps.map((a) => a.jobId));
    return jobs.filter((j) => j.status === 'Active' && !appliedIds.has(j.id)).slice(0, 2);
  }, [jobs, myApps]);

  const selectedJob = selectedApp ? jobs.find((j) => j.id === selectedApp.jobId) : null;

  return (
    <div className="jp-dash-shell">
      <Sidebar role={currentUser?.role || 'seeker'} />

      <div className="jp-dash-main">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="jp-page-title">
              {currentUser ? 'Job Seeker Dashboard' : 'My Applications (Sample View)'}
            </h1>
            <p className="jp-page-subtitle">
              Track your submitted applications, interview stages, and recommended roles.
            </p>
          </div>
          <Link to="/jobs" className="btn-jp-primary">
            <Briefcase size={15} /> Find Jobs
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="jp-kpi-grid">
          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Total Applications</span>
              <FileText size={16} />
            </div>
            <div className="jp-kpi-value">{counts.total}</div>
            <div className="jp-kpi-meta">{counts.saved} saved jobs bookmarked</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Pending Review</span>
              <Clock size={16} />
            </div>
            <div className="jp-kpi-value">{counts.pending}</div>
            <div className="jp-kpi-meta">Applied or under review</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Shortlisted / Active</span>
              <CheckCircle2 size={16} color="var(--jp-success)" />
            </div>
            <div className="jp-kpi-value">{counts.shortlisted}</div>
            <div className="jp-kpi-meta">Shortlisted, interview, or offer</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Saved Jobs</span>
              <Bookmark size={16} />
            </div>
            <div className="jp-kpi-value">{counts.saved}</div>
            <div className="jp-kpi-meta">{counts.rejected} rejected applications</div>
          </div>
        </div>

        {/* Status Overview Chart */}
        <div className="jp-panel mb-4">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">Application Status Overview</h2>
          </div>
          <div className="jp-panel-body">
            <div className="jp-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{top: 8, right: 16, left: -16, bottom: 0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--jp-border)" vertical={false} />
                  <XAxis dataKey="status" tick={{fill: 'var(--jp-text-muted)', fontSize: 12}} />
                  <YAxis allowDecimals={false} tick={{fill: 'var(--jp-text-muted)', fontSize: 12}} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--jp-surface)',
                      border: '1px solid var(--jp-border)',
                      borderRadius: '8px',
                      color: 'var(--jp-text)',
                    }}
                  />
                  <Bar dataKey="count" fill="var(--jp-primary)" radius={[5, 5, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Applications List with Filter Tabs */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <h2 style={{fontSize: '18px', fontWeight: 700, margin: 0}}>My Applications</h2>
          <div className="jp-segmented">
            {['All', ...APPLICATION_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                className={`jp-seg-btn${statusFilter === status ? ' active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {visibleApps.length === 0 ? (
          <div className="jp-empty-state mb-4">
            <FileText size={28} color="var(--jp-text-muted)" />
            <h3>No applications in this view</h3>
            <p>
              {statusFilter === 'All'
                ? 'Start applying to open roles to track your progress here.'
                : `No applications currently marked as "${statusFilter}".`}
            </p>
            <Link to="/jobs" className="btn-jp-primary">Explore Open Jobs</Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3 mb-5">
            {visibleApps.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                job={jobs.find((j) => j.id === app.jobId)}
                onView={setSelectedApp}
                onWithdraw={setWithdrawTarget}
              />
            ))}
          </div>
        )}

        {/* Recommended Jobs */}
        {recommendedJobs.length > 0 && (
          <div>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 style={{fontSize: '18px', fontWeight: 700, margin: 0}}>Recommended for You</h2>
              <Link to="/jobs" style={{fontSize: '13.5px', fontWeight: 600}}>See all jobs</Link>
            </div>
            <div className="jp-jobs-grid">
              {recommendedJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Application Detail Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        title="Application Details"
        onClose={() => setSelectedApp(null)}
        footer={
          <button type="button" className="btn-jp-primary" onClick={() => setSelectedApp(null)}>
            Close
          </button>
        }
      >
        {selectedApp && (
          <div className="d-flex flex-column gap-3" style={{fontSize: '14px'}}>
            <div>
              <div style={{fontWeight: 700, fontSize: '17px'}}>
                {selectedJob?.title || 'Role'}
              </div>
              <div className="jp-meta-line mt-1">
                <span>{selectedJob?.companyName || 'Company'}</span>
                <span className="jp-meta-sep">·</span>
                <span className="tabular-nums">Applied {formatDate(selectedApp.appliedDate)}</span>
                <span className="jp-meta-sep">·</span>
                <span className={`jp-status-text ${getStatusClass(selectedApp.status)}`}>
                  {selectedApp.status}
                </span>
              </div>
            </div>
            <div>
              <div className="jp-form-label">Applicant</div>
              <div>{selectedApp.fullName} · {selectedApp.email} · {selectedApp.phone}</div>
            </div>
            <div>
              <div className="jp-form-label">Resume</div>
              <div>{selectedApp.resumeName} ({selectedApp.resumeSize})</div>
            </div>
            <div>
              <div className="jp-form-label">Skills</div>
              <div>{selectedApp.skills}</div>
            </div>
            <div>
              <div className="jp-form-label">Experience</div>
              <div>{selectedApp.experience}</div>
            </div>
            <div>
              <div className="jp-form-label">Cover Letter</div>
              <p style={{margin: 0, color: 'var(--jp-text-secondary)', lineHeight: 1.6}}>
                {selectedApp.coverLetter}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Withdraw Confirmation Modal */}
      <Modal
        isOpen={Boolean(withdrawTarget)}
        title="Withdraw Application"
        onClose={() => setWithdrawTarget(null)}
        footer={
          <>
            <button type="button" className="btn-jp-secondary" onClick={() => setWithdrawTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-jp-danger"
              onClick={() => {
                withdrawApplication(withdrawTarget.id);
                setWithdrawTarget(null);
              }}
            >
              Confirm Withdraw
            </button>
          </>
        }
      >
        <p style={{margin: 0, color: 'var(--jp-text-secondary)', fontSize: '14.5px'}}>
          Are you sure you want to withdraw your application? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
