import {Link, useParams} from 'react-router-dom';
import {Globe, MapPin, Users, Calendar} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import JobCard from '../components/JobCard.jsx';

export default function CompanyProfile() {
  const {id} = useParams();
  const {companies, jobs} = useApp();

  const company = companies.find((c) => c.id === id) || companies[0];
  const companyJobs = jobs.filter((j) => j.companyId === company?.id && j.status === 'Active');

  if (!company) {
    return (
      <div className="jp-container py-5">
        <div className="jp-empty-state">
          <h3>Company not found</h3>
          <Link to="/jobs" className="btn-jp-primary">Browse Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="jp-page-header">
        <div className="jp-container">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
            <div className="d-flex align-items-start gap-3">
              <div
                className="jp-company-logo lg"
                style={{backgroundColor: company.brandBg, color: company.brandColor}}
              >
                {company.initials}
              </div>
              <div>
                <h1 className="jp-page-title">{company.name}</h1>
                <div className="jp-meta-line mt-1" style={{fontSize: '14px'}}>
                  <span>{company.industry}</span>
                  <span className="jp-meta-sep">·</span>
                  <span><MapPin size={13} style={{marginTop: '-2px'}} /> {company.location}</span>
                  <span className="jp-meta-sep">·</span>
                  <span><Users size={13} style={{marginTop: '-2px'}} /> {company.size}</span>
                  <span className="jp-meta-sep">·</span>
                  <span><Calendar size={13} style={{marginTop: '-2px'}} /> Founded {company.founded}</span>
                </div>
              </div>
            </div>

            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="btn-jp-secondary"
            >
              <Globe size={15} /> Visit Website
            </a>
          </div>
        </div>
      </section>

      <div className="jp-container py-4">
        {/* Switcher to explore all sample companies */}
        <div className="mb-4">
          <div style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--jp-text-muted)', marginBottom: '8px'}}>
            Browse Companies
          </div>
          <div className="jp-segmented">
            {companies.map((c) => (
              <Link
                key={c.id}
                to={`/company/${c.id}`}
                className={`jp-seg-btn${c.id === company.id ? ' active' : ''}`}
                style={{textDecoration: 'none'}}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="jp-panel mb-4">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">About {company.name}</h2>
          </div>
          <div className="jp-panel-body">
            <p style={{color: 'var(--jp-text-secondary)', fontSize: '15px', lineHeight: 1.7, maxWidth: '72ch', margin: 0}}>
              {company.description}
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 style={{fontSize: '20px', fontWeight: 800, margin: 0}}>
            Open Roles ({companyJobs.length})
          </h2>
          <Link to="/jobs" style={{fontSize: '13.5px', fontWeight: 600}}>View all companies</Link>
        </div>

        {companyJobs.length === 0 ? (
          <div className="jp-empty-state">
            <h3>No open roles right now</h3>
            <p>Check back soon or browse active listings across other companies.</p>
            <Link to="/jobs" className="btn-jp-primary">Browse All Jobs</Link>
          </div>
        ) : (
          <div className="jp-jobs-grid">
            {companyJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
