import {useState, useMemo} from 'react';
import {Link} from 'react-router-dom';
import {Briefcase, Users, CheckCircle2, FileText, Plus, Eye} from 'lucide-react';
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
import Modal from '../components/Modal.jsx';
import {APPLICATION_STATUSES} from '../data/initialData.js';
import {formatDate, getStatusClass} from '../utils/formatters.js';

export default function RecruiterDashboard() {
  const {jobs, applications, updateApplicationStatus} = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [jobFilter, setJobFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);

  const activeJobs = jobs.filter((j) => j.status === 'Active').length;
  const shortlistedCount = applications.filter(
    (a) => a.status === 'Shortlisted' || a.status === 'Interview' || a.status === 'Accepted'
  ).length;

  const filteredApplications = useMemo(
    () =>
      applications.filter((app) => {
        if (statusFilter !== 'All' && app.status !== statusFilter) return false;
        if (jobFilter !== 'All' && app.jobId !== jobFilter) return false;
        return true;
      }),
    [applications, statusFilter, jobFilter]
  );

  const pipelineChart = useMemo(
    () =>
      APPLICATION_STATUSES.map((status) => ({
        stage: status === 'Under Review' ? 'Review' : status,
        candidates: applications.filter((a) => a.status === status).length,
      })),
    [applications]
  );

  const selectedJob = selectedApp ? jobs.find((j) => j.id === selectedApp.jobId) : null;

  return (
    <div className="jp-dash-shell">
      <Sidebar role="recruiter" />

      <div className="jp-dash-main">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="jp-page-title">Recruiter Dashboard</h1>
            <p className="jp-page-subtitle">
              Monitor open postings, screen applicants, and advance candidates across hiring stages.
            </p>
          </div>
          <Link to="/manage-jobs" className="btn-jp-primary">
            <Plus size={16} /> Post &amp; Manage Jobs
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="jp-kpi-grid">
          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Total Postings</span>
              <Briefcase size={16} />
            </div>
            <div className="jp-kpi-value">{jobs.length}</div>
            <div className="jp-kpi-meta">{activeJobs} currently active</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Active Jobs</span>
              <CheckCircle2 size={16} color="var(--jp-success)" />
            </div>
            <div className="jp-kpi-value">{activeJobs}</div>
            <div className="jp-kpi-meta">{jobs.length - activeJobs} closed roles</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Total Applications</span>
              <FileText size={16} />
            </div>
            <div className="jp-kpi-value">{applications.length}</div>
            <div className="jp-kpi-meta">Across all open positions</div>
          </div>

          <div className="jp-kpi-card">
            <div className="jp-kpi-top">
              <span>Shortlisted Candidates</span>
              <Users size={16} color="var(--jp-primary)" />
            </div>
            <div className="jp-kpi-value">{shortlistedCount}</div>
            <div className="jp-kpi-meta">Shortlisted, interview, or accepted</div>
          </div>
        </div>

        {/* Hiring Pipeline Chart */}
        <div className="jp-panel mb-4">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">Candidate Pipeline Breakdown</h2>
          </div>
          <div className="jp-panel-body">
            <div className="jp-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineChart} margin={{top: 8, right: 16, left: -16, bottom: 0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--jp-border)" vertical={false} />
                  <XAxis dataKey="stage" tick={{fill: 'var(--jp-text-muted)', fontSize: 12}} />
                  <YAxis allowDecimals={false} tick={{fill: 'var(--jp-text-muted)', fontSize: 12}} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--jp-surface)',
                      border: '1px solid var(--jp-border)',
                      borderRadius: '8px',
                      color: 'var(--jp-text)',
                    }}
                  />
                  <Bar dataKey="candidates" fill="var(--jp-primary)" radius={[5, 5, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Applicants Table */}
        <div className="jp-panel">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">Incoming Applications ({filteredApplications.length})</h2>
            <div className="d-flex flex-wrap gap-2">
              <select
                className="jp-select"
                style={{width: 'auto', minHeight: '36px', fontSize: '13px'}}
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                aria-label="Filter applicants by job"
              >
                <option value="All">All jobs</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>

              <select
                className="jp-select"
                style={{width: 'auto', minHeight: '36px', fontSize: '13px'}}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter applicants by status"
              >
                <option value="All">All statuses</option>
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="jp-table-wrap">
            {filteredApplications.length === 0 ? (
              <div className="p-5 text-center" style={{color: 'var(--jp-text-muted)'}}>
                No applications match the selected filters.
              </div>
            ) : (
              <table className="jp-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Role</th>
                    <th>Applied</th>
                    <th>Resume</th>
                    <th>Stage</th>
                    <th className="num">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => {
                    const job = jobs.find((j) => j.id === app.jobId);
                    return (
                      <tr key={app.id}>
                        <td>
                          <div style={{fontWeight: 600, color: 'var(--jp-text)'}}>{app.fullName}</div>
                          <div style={{fontSize: '12px', color: 'var(--jp-text-muted)'}}>{app.email}</div>
                        </td>
                        <td>
                          <div style={{fontWeight: 500, color: 'var(--jp-text)'}}>
                            {job?.title || 'Removed role'}
                          </div>
                          <div style={{fontSize: '12px', color: 'var(--jp-text-muted)'}}>
                            {job?.companyName || '—'}
                          </div>
                        </td>
                        <td className="tabular-nums" style={{whiteSpace: 'nowrap'}}>
                          {formatDate(app.appliedDate)}
                        </td>
                        <td style={{fontSize: '12.5px'}}>{app.resumeName}</td>
                        <td>
                          <select
                            className="jp-select"
                            style={{minWidth: '138px', minHeight: '34px', padding: '4px 8px', fontSize: '13px'}}
                            value={app.status}
                            onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                            aria-label={`Update status for ${app.fullName}`}
                          >
                            {APPLICATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="num">
                          <button
                            type="button"
                            className="btn-jp-ghost"
                            onClick={() => setSelectedApp(app)}
                          >
                            <Eye size={15} /> View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Applicant Details Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        title="Candidate Application"
        onClose={() => setSelectedApp(null)}
        footer={
          <button type="button" className="btn-jp-primary" onClick={() => setSelectedApp(null)}>
            Close
          </button>
        }
      >
        {selectedApp && (
          <div className="d-flex flex-column gap-3" style={{fontSize: '14px'}}>
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div style={{fontSize: '18px', fontWeight: 700}}>{selectedApp.fullName}</div>
                <div style={{color: 'var(--jp-text-muted)', fontSize: '13px'}}>
                  {selectedApp.email} · {selectedApp.phone}
                </div>
              </div>
              <span className={`jp-status-text ${getStatusClass(selectedApp.status)}`}>
                {selectedApp.status}
              </span>
            </div>

            <div>
              <div className="jp-form-label">Applied role</div>
              <div>{selectedJob?.title || '—'} ({selectedJob?.companyName || '—'})</div>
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
              <div className="jp-form-label">Resume</div>
              <div>{selectedApp.resumeName} ({selectedApp.resumeSize})</div>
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
    </div>
  );
}
