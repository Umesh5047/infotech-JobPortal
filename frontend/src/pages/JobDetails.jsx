import {Link, useParams} from 'react-router-dom';
import {ArrowLeft, Bookmark, Building2, ArrowRight, CheckCircle2} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import JobCard from '../components/JobCard.jsx';
import {formatSalary, formatDate} from '../utils/formatters.js';

export default function JobDetails() {
  const {id} = useParams();
  const {jobs, companies, isJobSaved, toggleSaveJob, hasApplied} = useApp();

  const job = jobs.find((j) => j.id === id);
  if (!job) {
    return (
      <div className="jp-container py-5">
        <div className="jp-empty-state">
          <h3>Job posting not found</h3>
          <p>This listing may have been removed or the link is no longer valid.</p>
          <Link to="/jobs" className="btn-jp-primary">
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  const company = companies.find((c) => c.id === job.companyId);
  const saved = isJobSaved(job.id);
  const applied = hasApplied(job.id);
  const similarJobs = jobs
    .filter((j) => j.id !== job.id && j.status === 'Active' && (j.category === job.category || j.companyId === job.companyId))
    .slice(0, 3);

  return (
    <div>
      <section className="jp-page-header">
        <div className="jp-container">
          <Link
            to="/jobs"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13.5px',
              fontWeight: 500,
              color: 'var(--jp-text-muted)',
              marginBottom: '16px',
            }}
          >
            <ArrowLeft size={15} /> Back to job listings
          </Link>

          <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
            <div className="d-flex align-items-start gap-3">
              <div
                className="jp-company-logo lg"
                style={{
                  backgroundColor: company?.brandBg || 'var(--jp-primary-soft)',
                  color: company?.brandColor || 'var(--jp-primary)',
                }}
              >
                {company?.initials || job.companyName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="jp-page-title">{job.title}</h1>
                <div className="jp-meta-line mt-1" style={{fontSize: '14px'}}>
                  <Link to={`/company/${job.companyId}`} style={{fontWeight: 600}}>
                    {job.companyName}
                  </Link>
                  <span className="jp-meta-sep" aria-hidden="true">·</span>
                  <span>{job.location} ({job.workMode})</span>
                  <span className="jp-meta-sep" aria-hidden="true">·</span>
                  <span>{job.employmentType}</span>
                  <span className="jp-meta-sep" aria-hidden="true">·</span>
                  <span>{job.experienceLevel}</span>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn-jp-secondary"
                onClick={() => toggleSaveJob(job.id)}
              >
                <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved' : 'Save Job'}
              </button>
              {applied ? (
                <Link to="/applications" className="btn-jp-secondary">
                  <CheckCircle2 size={16} color="var(--jp-success)" /> Application Submitted
                </Link>
              ) : (
                <Link to={`/apply/${job.id}`} className="btn-jp-primary">
                  Apply Now <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="jp-container">
        <div className="jp-details-grid">
          <div className="jp-panel">
            <div className="jp-panel-body d-flex flex-column gap-4" style={{padding: '28px'}}>
              <section>
                <h2 style={{fontSize: '18px', fontWeight: 700, marginBottom: '10px'}}>About the role</h2>
                <p style={{color: 'var(--jp-text-secondary)', margin: 0, lineHeight: 1.7}}>
                  {job.description}
                </p>
              </section>

              <section style={{borderTop: '1px solid var(--jp-border)', paddingTop: '22px'}}>
                <h2 style={{fontSize: '18px', fontWeight: 700, marginBottom: '8px'}}>Responsibilities</h2>
                <ul className="jp-details-list">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>

              <section style={{borderTop: '1px solid var(--jp-border)', paddingTop: '22px'}}>
                <h2 style={{fontSize: '18px', fontWeight: 700, marginBottom: '8px'}}>Qualifications</h2>
                <ul className="jp-details-list">
                  {job.qualifications.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>

              <section style={{borderTop: '1px solid var(--jp-border)', paddingTop: '22px'}}>
                <h2 style={{fontSize: '18px', fontWeight: 700, marginBottom: '10px'}}>Required Skills</h2>
                <div className="jp-skill-list">
                  {job.skills.map((skill, idx) => (
                    <span key={skill}>
                      {skill}
                      {idx < job.skills.length - 1 && (
                        <span className="jp-meta-sep ms-3" aria-hidden="true">·</span>
                      )}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <aside className="d-flex flex-column gap-3">
            <div className="jp-panel">
              <div className="jp-panel-header">
                <h3 className="jp-panel-title">Role Overview</h3>
              </div>
              <div className="jp-panel-body d-flex flex-column gap-3" style={{fontSize: '14px'}}>
                <div>
                  <div style={{color: 'var(--jp-text-muted)', fontSize: '12.5px'}}>Salary range</div>
                  <div className="font-mono-num" style={{fontWeight: 700, fontSize: '17px'}}>
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </div>
                </div>
                <div>
                  <div style={{color: 'var(--jp-text-muted)', fontSize: '12.5px'}}>Category</div>
                  <div style={{fontWeight: 600}}>{job.category}</div>
                </div>
                <div>
                  <div style={{color: 'var(--jp-text-muted)', fontSize: '12.5px'}}>Experience level</div>
                  <div style={{fontWeight: 600}}>{job.experienceLevel}</div>
                </div>
                <div>
                  <div style={{color: 'var(--jp-text-muted)', fontSize: '12.5px'}}>Posted on</div>
                  <div className="tabular-nums" style={{fontWeight: 600}}>
                    {formatDate(job.postedDate)}
                  </div>
                </div>
                {job.deadline && (
                  <div>
                    <div style={{color: 'var(--jp-text-muted)', fontSize: '12.5px'}}>Application deadline</div>
                    <div className="tabular-nums" style={{fontWeight: 600}}>
                      {formatDate(job.deadline)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {company && (
              <div className="jp-panel">
                <div className="jp-panel-header">
                  <h3 className="jp-panel-title">About {company.name}</h3>
                </div>
                <div className="jp-panel-body">
                  <p style={{fontSize: '13.5px', color: 'var(--jp-text-secondary)', lineHeight: 1.6}}>
                    {company.description}
                  </p>
                  <div className="jp-meta-line mb-3" style={{fontSize: '12.5px'}}>
                    <span>{company.industry}</span>
                    <span className="jp-meta-sep" aria-hidden="true">·</span>
                    <span>{company.size}</span>
                  </div>
                  <Link to={`/company/${company.id}`} className="btn-jp-secondary w-100">
                    <Building2 size={15} /> View Company Profile
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>

        {similarJobs.length > 0 && (
          <section className="pb-4">
            <h2 style={{fontSize: '20px', fontWeight: 800, marginBottom: '16px'}}>Similar Roles</h2>
            <div className="jp-jobs-grid">
              {similarJobs.map((item) => (
                <JobCard key={item.id} job={item} showExcerpt={false} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
