import {Link} from 'react-router-dom';
import {Bookmark, ArrowRight, Trash2} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import Sidebar from '../components/Sidebar.jsx';
import {formatSalary, formatRelativeDate} from '../utils/formatters.js';

export default function SavedJobs() {
  const {currentUser, jobs, companies, savedJobIds, toggleSaveJob, hasApplied} = useApp();
  const savedJobs = jobs.filter((job) => savedJobIds.includes(job.id));

  return (
    <div className="jp-dash-shell">
      <Sidebar role={currentUser?.role || 'seeker'} />

      <div className="jp-dash-main">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="jp-page-title">Saved Jobs</h1>
            <p className="jp-page-subtitle">
              Bookmarked roles saved in your browser so you can review and apply anytime.
            </p>
          </div>
          <Link to="/jobs" className="btn-jp-secondary">
            Browse More Jobs
          </Link>
        </div>

        {savedJobs.length === 0 ? (
          <div className="jp-empty-state">
            <Bookmark size={28} color="var(--jp-text-muted)" />
            <h3>No saved jobs yet</h3>
            <p>
              Bookmark interesting roles while browsing so you can compare compensation and apply
              when you are ready.
            </p>
            <Link to="/jobs" className="btn-jp-primary">
              Explore Open Roles
            </Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {savedJobs.map((job) => {
              const company = companies.find((c) => c.id === job.companyId);
              const applied = hasApplied(job.id);
              return (
                <article key={job.id} className="jp-job-card">
                  <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3">
                      <div
                        className="jp-company-logo"
                        style={{
                          backgroundColor: company?.brandBg || 'var(--jp-primary-soft)',
                          color: company?.brandColor || 'var(--jp-primary)',
                        }}
                      >
                        {company?.initials || job.companyName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <Link to={`/jobs/${job.id}`} className="jp-job-title-link">
                          {job.title}
                        </Link>
                        <div className="jp-meta-line mt-1">
                          <Link to={`/company/${job.companyId}`} className="jp-job-company-link">
                            {job.companyName}
                          </Link>
                          <span className="jp-meta-sep">·</span>
                          <span>{job.location}</span>
                          <span className="jp-meta-sep">·</span>
                          <span>{job.employmentType}</span>
                          <span className="jp-meta-sep">·</span>
                          <span className="tabular-nums">{formatRelativeDate(job.postedDate)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="jp-job-salary">{formatSalary(job.salaryMin, job.salaryMax)}</div>
                  </div>

                  <div className="jp-job-footer">
                    <button
                      type="button"
                      className="btn-jp-danger"
                      onClick={() => toggleSaveJob(job.id)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>

                    <div className="d-flex align-items-center gap-2">
                      <Link to={`/jobs/${job.id}`} className="btn-jp-secondary">
                        View Details
                      </Link>
                      {applied ? (
                        <Link to="/applications" className="btn-jp-secondary">
                          Applied
                        </Link>
                      ) : (
                        <Link to={`/apply/${job.id}`} className="btn-jp-primary">
                          Apply Now <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
