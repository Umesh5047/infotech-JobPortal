import {Link} from 'react-router-dom';
import {Eye, Trash2} from 'lucide-react';
import {formatDate, getStatusClass} from '../utils/formatters.js';

export default function ApplicationCard({application, job, onView, onWithdraw}) {
  return (
    <article className="jp-job-card">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
        <div>
          <Link to={job ? `/jobs/${job.id}` : '/jobs'} className="jp-job-title-link">
            {job?.title || 'Role no longer listed'}
          </Link>
          <div className="jp-meta-line mt-1">
            <span>{job?.companyName || 'Company'}</span>
            <span className="jp-meta-sep" aria-hidden="true">·</span>
            <span>{job?.location || 'Remote'}</span>
            <span className="jp-meta-sep" aria-hidden="true">·</span>
            <span className="tabular-nums">Applied {formatDate(application.appliedDate)}</span>
          </div>
        </div>

        <span className={`jp-status-text ${getStatusClass(application.status)}`}>
          {application.status}
        </span>
      </div>

      <div className="jp-job-footer">
        <div style={{fontSize: '13px', color: 'var(--jp-text-muted)'}}>
          Resume: <strong style={{color: 'var(--jp-text-secondary)'}}>{application.resumeName}</strong>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button type="button" className="btn-jp-secondary" onClick={() => onView(application)}>
            <Eye size={15} /> View Details
          </button>
          <button type="button" className="btn-jp-danger" onClick={() => onWithdraw(application)}>
            <Trash2 size={14} /> Withdraw
          </button>
        </div>
      </div>
    </article>
  );
}
