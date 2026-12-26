import {useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {ArrowLeft, Upload, CheckCircle2, FileText} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import {formatSalary, validateEmail, validatePhone} from '../utils/formatters.js';

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ApplyJob() {
  const {id} = useParams();
  const {jobs, currentUser, hasApplied, submitApplication} = useApp();
  const job = jobs.find((j) => j.id === id);

  const [form, setForm] = useState({
    fullName: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    skills: currentUser?.skills?.join(', ') || '',
    experience: currentUser?.experience?.[0]
      ? `${currentUser.experience[0].role} at ${currentUser.experience[0].company} (${currentUser.experience[0].duration})`
      : '',
    coverLetter: '',
  });
  const [resumeFile, setResumeFile] = useState(
    currentUser?.resume
      ? {name: currentUser.resume.fileName, sizeLabel: currentUser.resume.size}
      : null
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!job) {
    return (
      <div className="jp-container py-5">
        <div className="jp-empty-state">
          <h3>Job listing not found</h3>
          <p>We could not find the role you are trying to apply for.</p>
          <Link to="/jobs" className="btn-jp-primary">Browse Jobs</Link>
        </div>
      </div>
    );
  }

  const alreadyApplied = hasApplied(job.id);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const validExt = ['pdf', 'doc', 'docx'].includes(ext);
    if (!ALLOWED_TYPES.includes(file.type) && !validExt) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Please upload a PDF, DOC, or DOCX resume file.',
      }));
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Resume file size must be under 5 MB.',
      }));
      return;
    }
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setResumeFile({name: file.name, sizeLabel});
    setErrors((prev) => ({...prev, resume: ''}));
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({...prev, [field]: value}));
    if (errors[field]) setErrors((prev) => ({...prev, [field]: ''}));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitError('');
    const nextErrors = {};

    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!validateEmail(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!validatePhone(form.phone)) nextErrors.phone = 'Enter a valid phone number (10–15 digits).';
    if (!resumeFile) nextErrors.resume = 'Please attach a resume file (PDF, DOC, or DOCX).';
    if (!form.skills.trim()) nextErrors.skills = 'List at least one relevant skill.';
    if (!form.experience.trim()) nextErrors.experience = 'Summarize your relevant experience.';
    if (form.coverLetter.trim().length < 20) {
      nextErrors.coverLetter = 'Please write a brief cover letter (at least 20 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const result = submitApplication({
      jobId: job.id,
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      skills: form.skills,
      experience: form.experience,
      coverLetter: form.coverLetter,
      resumeName: resumeFile.name,
      resumeSize: resumeFile.sizeLabel,
    });

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }
    setSubmitted(true);
  };

  if (submitted || alreadyApplied) {
    return (
      <div className="jp-container py-5" style={{maxWidth: '640px'}}>
        <div className="jp-panel">
          <div className="jp-panel-body text-center py-5 px-4">
            <CheckCircle2 size={44} color="var(--jp-success)" />
            <h1 style={{fontSize: '24px', fontWeight: 800, marginTop: '16px', marginBottom: '8px'}}>
              {submitted ? 'Application Submitted' : 'Already Applied'}
            </h1>
            <p style={{color: 'var(--jp-text-secondary)', fontSize: '15px', marginBottom: '24px'}}>
              {submitted
                ? `Your application for ${job.title} at ${job.companyName} has been saved to your tracker.`
                : `You already have an active application on file for ${job.title} at ${job.companyName}.`}
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <Link to="/applications" className="btn-jp-primary">
                View My Applications
              </Link>
              <Link to="/jobs" className="btn-jp-secondary">
                Browse More Jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="jp-page-header">
        <div className="jp-container" style={{maxWidth: '820px'}}>
          <Link
            to={`/jobs/${job.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13.5px',
              color: 'var(--jp-text-muted)',
              marginBottom: '12px',
            }}
          >
            <ArrowLeft size={15} /> Back to role details
          </Link>
          <h1 className="jp-page-title">Apply for {job.title}</h1>
          <div className="jp-meta-line mt-1">
            <span>{job.companyName}</span>
            <span className="jp-meta-sep" aria-hidden="true">·</span>
            <span>{job.location}</span>
            <span className="jp-meta-sep" aria-hidden="true">·</span>
            <span className="font-mono-num">{formatSalary(job.salaryMin, job.salaryMax)}</span>
          </div>
        </div>
      </section>

      <div className="jp-container py-4" style={{maxWidth: '820px'}}>
        <div className="jp-panel">
          <div className="jp-panel-body" style={{padding: '28px'}}>
            {submitError && (
              <div
                className="mb-4 p-3"
                role="alert"
                style={{
                  backgroundColor: 'var(--jp-danger-soft)',
                  color: 'var(--jp-danger)',
                  borderRadius: 'var(--jp-radius-sm)',
                  fontSize: '13.5px',
                  fontWeight: 500,
                }}
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="app-name" className="jp-form-label">Full name *</label>
                  <input
                    id="app-name"
                    type="text"
                    className={`jp-input${errors.fullName ? ' jp-input-error' : ''}`}
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Jordan Taylor"
                  />
                  {errors.fullName && <div className="jp-field-error">{errors.fullName}</div>}
                </div>

                <div className="col-md-6">
                  <label htmlFor="app-email" className="jp-form-label">Email address *</label>
                  <input
                    id="app-email"
                    type="email"
                    className={`jp-input${errors.email ? ' jp-input-error' : ''}`}
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@example.com"
                  />
                  {errors.email && <div className="jp-field-error">{errors.email}</div>}
                </div>

                <div className="col-md-6">
                  <label htmlFor="app-phone" className="jp-form-label">Phone number *</label>
                  <input
                    id="app-phone"
                    type="tel"
                    className={`jp-input${errors.phone ? ' jp-input-error' : ''}`}
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+1 (415) 555-0142"
                  />
                  {errors.phone && <div className="jp-field-error">{errors.phone}</div>}
                </div>

                <div className="col-md-6">
                  <label htmlFor="app-skills" className="jp-form-label">Key skills *</label>
                  <input
                    id="app-skills"
                    type="text"
                    className={`jp-input${errors.skills ? ' jp-input-error' : ''}`}
                    value={form.skills}
                    onChange={(e) => handleChange('skills', e.target.value)}
                    placeholder="React, TypeScript, Node.js"
                  />
                  {errors.skills && <div className="jp-field-error">{errors.skills}</div>}
                </div>

                <div className="col-12">
                  <label htmlFor="app-resume" className="jp-form-label">Resume (PDF, DOC, DOCX · max 5 MB) *</label>
                  <label htmlFor="app-resume" className="jp-upload-zone d-block">
                    <input
                      id="app-resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      style={{display: 'none'}}
                    />
                    {resumeFile ? (
                      <div className="d-flex align-items-center justify-content-center gap-2">
                        <FileText size={20} color="var(--jp-primary)" />
                        <span style={{fontWeight: 600, fontSize: '14px'}}>{resumeFile.name}</span>
                        <span style={{fontSize: '12.5px', color: 'var(--jp-text-muted)'}}>
                          ({resumeFile.sizeLabel})
                        </span>
                      </div>
                    ) : (
                      <div>
                        <Upload size={22} color="var(--jp-text-muted)" />
                        <div style={{fontSize: '14px', fontWeight: 600, marginTop: '6px'}}>
                          Click to select your resume file
                        </div>
                        <div style={{fontSize: '12.5px', color: 'var(--jp-text-muted)'}}>
                          Simulated client-side upload — files never leave your browser
                        </div>
                      </div>
                    )}
                  </label>
                  {errors.resume && <div className="jp-field-error">{errors.resume}</div>}
                </div>

                <div className="col-12">
                  <label htmlFor="app-exp" className="jp-form-label">Relevant experience *</label>
                  <input
                    id="app-exp"
                    type="text"
                    className={`jp-input${errors.experience ? ' jp-input-error' : ''}`}
                    value={form.experience}
                    onChange={(e) => handleChange('experience', e.target.value)}
                    placeholder="e.g. 3 years building React web applications and REST APIs"
                  />
                  {errors.experience && <div className="jp-field-error">{errors.experience}</div>}
                </div>

                <div className="col-12">
                  <label htmlFor="app-cover" className="jp-form-label">Cover letter *</label>
                  <textarea
                    id="app-cover"
                    className={`jp-textarea${errors.coverLetter ? ' jp-input-error' : ''}`}
                    value={form.coverLetter}
                    onChange={(e) => handleChange('coverLetter', e.target.value)}
                    placeholder="Share why this role fits your experience and what you would like to build..."
                  />
                  {errors.coverLetter && <div className="jp-field-error">{errors.coverLetter}</div>}
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-4 pt-3" style={{borderTop: '1px solid var(--jp-border)'}}>
                <Link to={`/jobs/${job.id}`} className="btn-jp-secondary">
                  Cancel
                </Link>
                <button type="submit" className="btn-jp-primary">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
