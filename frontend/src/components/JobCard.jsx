import {Link} from 'react-router-dom';
import {Bookmark, ArrowRight} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import {formatSalary, formatRelativeDate} from '../utils/formatters.js';

export default function JobCard({job, showExcerpt = true}) {
  const {companies, isJobSaved, toggleSaveJob, hasApplied} = useApp();
  const company = companies.find((c) => c.id === job.companyId);
  const saved = isJobSaved(job.id);
  const applied = hasApplied(job.id);

  return (
    <article className="jp-job-card">
      <div>
        <div className="jp-job-card-head">
          <div className="d-flex align-items-start gap-3" style={{minWidth: 0}}>
            <div
              className="jp-company-logo"
              style={{
                backgroundColor: company?.brandBg || 'var(--jp-primary-soft)',
                color: company?.brandColor || 'var(--jp-primary)',
              }}
              aria-hidden="true"
            >
              {company?.initials || job.companyName.slice(0, 2).toUpperCase()}
            </div>
            <div style={{minWidth: 0}}>
              <Link to={`/jobs/${job.id}`} className="jp-job-title-link">
                {job.title}
              </Link>
              <Link to={`/company/${job.companyId}`} className="jp-job-company-link">
                {job.companyName}
              </Link>
            </div>
          </div>

          <button
            type="button"
            className={`jp-bookmark-btn${saved ? ' saved' : ''}`}
            onClick={() => toggleSaveJob(job.id)}
            aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
            title={saved ? 'Saved' : 'Save job'}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="jp-meta-line mt-3">
          <span>{job.location}</span>
          <span className="jp-meta-sep" aria-hidden="true">·</span>
          <span>{job.employmentType}</span>
          <span className="jp-meta-sep" aria-hidden="true">·</span>
          <span>{job.experienceLevel}</span>
          <span className="jp-meta-sep" aria-hidden="true">·</span>
          <span className="tabular-nums">{formatRelativeDate(job.postedDate)}</span>
        </div>

        {showExcerpt && <p className="jp-job-excerpt mt-3">{job.description}</p>}
      </div>

      <div className="jp-job-footer">
        <div>
          <div className="jp-job-salary">{formatSalary(job.salaryMin, job.salaryMax)}</div>
          <div style={{fontSize: '12px', color: 'var(--jp-text-muted)'}}>{job.category}</div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link to={`/jobs/${job.id}`} className="btn-jp-ghost">
            Details
          </Link>
          {applied ? (
            <Link to="/applications" className="btn-jp-secondary">
              Applied
            </Link>
          ) : (
            <Link to={`/apply/${job.id}`} className="btn-jp-primary">
              Apply <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
