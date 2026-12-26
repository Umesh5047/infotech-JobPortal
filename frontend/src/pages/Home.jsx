import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import {JOB_CATEGORIES, TESTIMONIALS} from '../data/initialData.js';
import SearchBar from '../components/SearchBar.jsx';
import JobCard from '../components/JobCard.jsx';
import {getInitials} from '../utils/formatters.js';
import heroWorkspace from '../assets/images/hero_workspace.jpg';
import officeTeam from '../assets/images/office_team.jpg';

const WHY_ITEMS = [
  {
    num: '01',
    title: 'Transparent Salary Ranges',
    text: 'Every active listing includes clear compensation bands, work mode, and experience expectations upfront.',
  },
  {
    num: '02',
    title: 'One-Step Application Tracking',
    text: 'Submit your resume once and follow every stage from Applied through Shortlisted, Interview, and Offer.',
  },
  {
    num: '03',
    title: 'Built for Hiring Teams',
    text: 'Recruiters publish roles, review incoming resumes, filter candidates, and update hiring stages in one place.',
  },
  {
    num: '04',
    title: 'Instant Local Persistence',
    text: 'Saved roles, profile edits, new postings, and applications stay safely stored across browser refreshes.',
  },
];

export default function Home() {
  const {jobs, companies, users, applications} = useApp();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  const activeJobs = jobs.filter((j) => j.status === 'Active');
  const featuredJobs = activeJobs.filter((j) => j.featured).slice(0, 6);
  const topCompanies = companies.slice(0, 8);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (location.trim()) params.set('loc', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="jp-hero">
        <div className="jp-container">
          <div className="jp-hero-grid">
            <div className="jp-hero-copy">
              <div className="jp-hero-kicker">Curated engineering &amp; product careers</div>
              <h1 className="jp-hero-title">Find Your Dream Job Today</h1>
              <p className="jp-hero-subtitle">
                Explore verified software, AI, cloud, and product design roles with upfront salary
                bands. Apply directly and track every decision from one calm workspace.
              </p>

              <SearchBar
                keyword={keyword}
                location={location}
                onKeywordChange={setKeyword}
                onLocationChange={setLocation}
                onSubmit={handleSearch}
              />

              <div className="jp-meta-line mt-3" style={{fontSize: '13px'}}>
                <span>Popular searches:</span>
                <Link to="/jobs?q=React">React</Link>
                <span className="jp-meta-sep" aria-hidden="true">·</span>
                <Link to="/jobs?q=Python">Python</Link>
                <span className="jp-meta-sep" aria-hidden="true">·</span>
                <Link to="/jobs?loc=Remote">Remote</Link>
                <span className="jp-meta-sep" aria-hidden="true">·</span>
                <Link to="/jobs?cat=UI%2FUX%20Design">UI/UX Design</Link>
              </div>
            </div>

            <div className="jp-hero-media">
              <img
                src={heroWorkspace}
                alt="Bright modern software engineering studio overlooking a city skyline"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Platform Statistics Row */}
          <div className="jp-stats-strip">
            <div className="jp-stat-item">
              <span className="jp-stat-value">{activeJobs.length}</span>
              <span className="jp-stat-label">Active open positions</span>
            </div>
            <div className="jp-stat-item">
              <span className="jp-stat-value">{companies.length}</span>
              <span className="jp-stat-label">Verified hiring companies</span>
            </div>
            <div className="jp-stat-item">
              <span className="jp-stat-value">{users.filter((u) => u.role === 'seeker').length}</span>
              <span className="jp-stat-label">Registered candidates</span>
            </div>
            <div className="jp-stat-item">
              <span className="jp-stat-value">{applications.length}</span>
              <span className="jp-stat-label">Applications tracked</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Job Categories */}
      <section className="jp-section">
        <div className="jp-container">
          <div className="jp-section-header">
            <div>
              <h2 className="jp-section-title">Popular Categories</h2>
              <p className="jp-section-sub">Browse roles by core engineering and design discipline.</p>
            </div>
            <Link to="/jobs" className="btn-jp-secondary">
              View All Roles <ArrowRight size={15} />
            </Link>
          </div>

          <div className="jp-category-grid">
            {JOB_CATEGORIES.map((category) => {
              const count = activeJobs.filter((j) => j.category === category).length;
              return (
                <Link
                  key={category}
                  to={`/jobs?cat=${encodeURIComponent(category)}`}
                  className="jp-category-card"
                >
                  <div>
                    <div className="jp-category-name">{category}</div>
                    <div className="jp-category-count">
                      {count} {count === 1 ? 'open role' : 'open roles'}
                    </div>
                  </div>
                  <ArrowRight size={17} color="var(--jp-text-muted)" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="jp-section jp-section-alt">
        <div className="jp-container">
          <div className="jp-section-header">
            <div>
              <h2 className="jp-section-title">Featured Opportunities</h2>
              <p className="jp-section-sub">Recently published positions from actively hiring teams.</p>
            </div>
            <Link to="/jobs" className="btn-jp-primary">
              Browse All {activeJobs.length} Jobs
            </Link>
          </div>

          <div className="jp-jobs-grid">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>

      {/* Top Companies */}
      <section className="jp-section">
        <div className="jp-container">
          <div className="jp-section-header">
            <div>
              <h2 className="jp-section-title">Top Companies Hiring</h2>
              <p className="jp-section-sub">Learn about each engineering culture and see their open roles.</p>
            </div>
          </div>

          <div className="jp-companies-grid">
            {topCompanies.map((company) => {
              const openCount = activeJobs.filter((j) => j.companyId === company.id).length;
              return (
                <Link key={company.id} to={`/company/${company.id}`} className="jp-company-card">
                  <div className="d-flex align-items-center justify-content-between">
                    <div
                      className="jp-company-logo"
                      style={{backgroundColor: company.brandBg, color: company.brandColor}}
                    >
                      {company.initials}
                    </div>
                    <span style={{fontSize: '12.5px', color: 'var(--jp-text-muted)'}} className="tabular-nums">
                      {openCount} {openCount === 1 ? 'role' : 'roles'}
                    </span>
                  </div>
                  <div>
                    <div style={{fontFamily: 'var(--jp-font-display)', fontWeight: 700, fontSize: '15.5px'}}>
                      {company.name}
                    </div>
                    <div style={{fontSize: '13px', color: 'var(--jp-text-muted)'}}>
                      {company.industry} · {company.location}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="jp-section jp-section-alt">
        <div className="jp-container">
          <div className="jp-why-grid">
            <div className="jp-why-media">
              <img
                src={officeTeam}
                alt="Product designer and software engineers reviewing application designs together"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="jp-why-list">
              <h2 className="jp-section-title mb-2">Why Choose JobPortal</h2>
              <p className="jp-section-sub mb-4">
                A focused workflow designed for both job seekers and technical recruiters.
              </p>

              {WHY_ITEMS.map((item) => (
                <div key={item.num} className="jp-why-row">
                  <span className="jp-why-num">{item.num}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="jp-section">
        <div className="jp-container">
          <div className="jp-section-header">
            <div>
              <h2 className="jp-section-title">What Members Say</h2>
              <p className="jp-section-sub">Feedback from engineers and recruiting leads using the platform.</p>
            </div>
          </div>

          <div className="jp-testimonials-grid">
            {TESTIMONIALS.map((item) => (
              <figure key={item.id} className="jp-testimonial-card m-0">
                <blockquote className="jp-testimonial-quote">“{item.quote}”</blockquote>
                <figcaption className="jp-testimonial-author">
                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="jp-avatar-img"
                      style={{width: '40px', height: '40px'}}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span
                      className="jp-avatar-initials"
                      style={{width: '40px', height: '40px', fontSize: '13px'}}
                    >
                      {getInitials(item.name)}
                    </span>
                  )}
                  <div>
                    <div style={{fontWeight: 700, fontSize: '14px'}}>{item.name}</div>
                    <div style={{fontSize: '12.5px', color: 'var(--jp-text-muted)'}}>
                      {item.role} · {item.company}
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Band */}
      <section className="jp-section" style={{paddingTop: '16px', paddingBottom: '16px'}}>
        <div className="jp-container">
          <div className="jp-cta-band">
            <div>
              <h2>Ready for your next move?</h2>
              <p>Create a free account to apply faster or post open roles for your team.</p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <Link
                to="/signup"
                className="btn-jp-secondary"
                style={{backgroundColor: '#ffffff', color: '#0f172a', borderColor: '#ffffff'}}
              >
                Create Account
              </Link>
              <Link
                to="/jobs"
                className="btn-jp-secondary"
                style={{backgroundColor: 'transparent', color: '#ffffff', borderColor: 'rgba(255,255,255,0.55)'}}
              >
                Explore Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
