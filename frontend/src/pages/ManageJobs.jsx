import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Plus, Pencil, Trash2} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import Sidebar from '../components/Sidebar.jsx';
import Modal from '../components/Modal.jsx';
import {
  JOB_CATEGORIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
} from '../data/initialData.js';
import {formatSalary, formatDate} from '../utils/formatters.js';

const EMPTY_JOB = {
  title: '',
  companyName: 'Northstar Systems',
  category: 'Software Development',
  location: '',
  workMode: 'Hybrid',
  employmentType: 'Full-time',
  experienceLevel: 'Mid Level',
  salaryMin: '110000',
  salaryMax: '145000',
  deadline: '2027-02-28',
  skills: '',
  description: '',
};

export default function ManageJobs() {
  const {currentUser, jobs, applications, createJob, updateJob, deleteJob, toggleJobStatus} = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');

  const openCreateModal = () => {
    setEditingJob(null);
    setForm(EMPTY_JOB);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setForm({
      title: job.title,
      companyName: job.companyName,
      category: job.category,
      location: job.location,
      workMode: job.workMode || 'Hybrid',
      employmentType: job.employmentType,
      experienceLevel: job.experienceLevel,
      salaryMin: String(job.salaryMin || ''),
      salaryMax: String(job.salaryMax || ''),
      deadline: job.deadline || '',
      skills: (job.skills || []).join(', '),
      description: job.description,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Job title is required.';
    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.';
    if (!form.location.trim()) nextErrors.location = 'Location is required.';
    if (!form.description.trim()) nextErrors.description = 'Description is required.';
    if (Number(form.salaryMax) > 0 && Number(form.salaryMin) > Number(form.salaryMax)) {
      nextErrors.salaryMax = 'Max salary must be greater than or equal to min salary.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (editingJob) {
      updateJob(editingJob.id, form);
    } else {
      createJob(form);
    }
    setModalOpen(false);
  };

  const filteredJobs = jobs.filter((job) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${job.title} ${job.companyName} ${job.location} ${job.category}`.toLowerCase().includes(q);
  });

  return (
    <div className="jp-dash-shell">
      <Sidebar role={currentUser?.role === 'admin' ? 'admin' : 'recruiter'} />

      <div className="jp-dash-main">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h1 className="jp-page-title">Manage Job Postings</h1>
            <p className="jp-page-subtitle">
              Create, edit, close, or delete open roles. Changes reflect immediately on the job board.
            </p>
          </div>
          <button type="button" className="btn-jp-primary" onClick={openCreateModal}>
            <Plus size={16} /> Create Job Posting
          </button>
        </div>

        <div className="jp-panel">
          <div className="jp-panel-header">
            <h2 className="jp-panel-title">All Listings ({filteredJobs.length})</h2>
            <input
              type="text"
              className="jp-input"
              style={{maxWidth: '280px', minHeight: '36px'}}
              placeholder="Filter postings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="jp-table-wrap">
            <table className="jp-table">
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Location</th>
                  <th>Salary</th>
                  <th className="num">Applicants</th>
                  <th>Posted</th>
                  <th>Status</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => {
                  const applicantCount = applications.filter((a) => a.jobId === job.id).length;
                  return (
                    <tr key={job.id}>
                      <td>
                        <Link
                          to={`/jobs/${job.id}`}
                          style={{fontWeight: 600, color: 'var(--jp-text)', textDecoration: 'none'}}
                        >
                          {job.title}
                        </Link>
                        <div style={{fontSize: '12px', color: 'var(--jp-text-muted)'}}>
                          {job.companyName} · {job.employmentType}
                        </div>
                      </td>
                      <td>{job.location}</td>
                      <td className="font-mono-num" style={{whiteSpace: 'nowrap'}}>
                        {formatSalary(job.salaryMin, job.salaryMax)}
                      </td>
                      <td className="num">{applicantCount}</td>
                      <td className="tabular-nums" style={{whiteSpace: 'nowrap'}}>
                        {formatDate(job.postedDate)}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleJobStatus(job.id)}
                          className={`jp-status-text ${job.status === 'Active' ? 'jp-status-accepted' : 'jp-status-rejected'}`}
                          style={{background: 'none', border: 'none', padding: 0, cursor: 'pointer'}}
                          title="Click to toggle status"
                        >
                          {job.status}
                        </button>
                      </td>
                      <td className="num" style={{whiteSpace: 'nowrap'}}>
                        <button
                          type="button"
                          className="btn-jp-ghost"
                          onClick={() => openEditModal(job)}
                          aria-label={`Edit ${job.title}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-jp-ghost"
                          style={{color: 'var(--jp-danger)'}}
                          onClick={() => setDeleteTarget(job)}
                          aria-label={`Delete ${job.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Job Modal */}
      <Modal
        isOpen={modalOpen}
        title={editingJob ? 'Edit Job Posting' : 'Create Job Posting'}
        onClose={() => setModalOpen(false)}
        wide
        footer={
          <>
            <button type="button" className="btn-jp-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="job-crud-form" className="btn-jp-primary">
              {editingJob ? 'Save Changes' : 'Publish Job'}
            </button>
          </>
        }
      >
        <form id="job-crud-form" onSubmit={handleSave} noValidate>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="job-title" className="jp-form-label">Job title *</label>
              <input
                id="job-title"
                type="text"
                className={`jp-input${errors.title ? ' jp-input-error' : ''}`}
                value={form.title}
                onChange={(e) => setForm((f) => ({...f, title: e.target.value}))}
              />
              {errors.title && <div className="jp-field-error">{errors.title}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="job-company" className="jp-form-label">Company name *</label>
              <input
                id="job-company"
                type="text"
                className={`jp-input${errors.companyName ? ' jp-input-error' : ''}`}
                value={form.companyName}
                onChange={(e) => setForm((f) => ({...f, companyName: e.target.value}))}
              />
              {errors.companyName && <div className="jp-field-error">{errors.companyName}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="job-cat" className="jp-form-label">Category</label>
              <select
                id="job-cat"
                className="jp-select"
                value={form.category}
                onChange={(e) => setForm((f) => ({...f, category: e.target.value}))}
              >
                {JOB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label htmlFor="job-loc" className="jp-form-label">Location *</label>
              <input
                id="job-loc"
                type="text"
                className={`jp-input${errors.location ? ' jp-input-error' : ''}`}
                value={form.location}
                onChange={(e) => setForm((f) => ({...f, location: e.target.value}))}
                placeholder="San Francisco, CA or Remote"
              />
              {errors.location && <div className="jp-field-error">{errors.location}</div>}
            </div>

            <div className="col-md-4">
              <label htmlFor="job-type" className="jp-form-label">Employment type</label>
              <select
                id="job-type"
                className="jp-select"
                value={form.employmentType}
                onChange={(e) => setForm((f) => ({...f, employmentType: e.target.value}))}
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label htmlFor="job-exp" className="jp-form-label">Experience level</label>
              <select
                id="job-exp"
                className="jp-select"
                value={form.experienceLevel}
                onChange={(e) => setForm((f) => ({...f, experienceLevel: e.target.value}))}
              >
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label htmlFor="job-deadline" className="jp-form-label">Application deadline</label>
              <input
                id="job-deadline"
                type="date"
                className="jp-input"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({...f, deadline: e.target.value}))}
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="job-sal-min" className="jp-form-label">Minimum salary (USD)</label>
              <input
                id="job-sal-min"
                type="number"
                className="jp-input"
                value={form.salaryMin}
                onChange={(e) => setForm((f) => ({...f, salaryMin: e.target.value}))}
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="job-sal-max" className="jp-form-label">Maximum salary (USD)</label>
              <input
                id="job-sal-max"
                type="number"
                className={`jp-input${errors.salaryMax ? ' jp-input-error' : ''}`}
                value={form.salaryMax}
                onChange={(e) => setForm((f) => ({...f, salaryMax: e.target.value}))}
              />
              {errors.salaryMax && <div className="jp-field-error">{errors.salaryMax}</div>}
            </div>

            <div className="col-12">
              <label htmlFor="job-skills" className="jp-form-label">Required skills (comma-separated)</label>
              <input
                id="job-skills"
                type="text"
                className="jp-input"
                value={form.skills}
                onChange={(e) => setForm((f) => ({...f, skills: e.target.value}))}
                placeholder="React, TypeScript, Node.js, PostgreSQL"
              />
            </div>

            <div className="col-12">
              <label htmlFor="job-desc" className="jp-form-label">Job description *</label>
              <textarea
                id="job-desc"
                className={`jp-textarea${errors.description ? ' jp-input-error' : ''}`}
                value={form.description}
                onChange={(e) => setForm((f) => ({...f, description: e.target.value}))}
                placeholder="Describe the team, mission, and core responsibilities..."
              />
              {errors.description && <div className="jp-field-error">{errors.description}</div>}
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        title="Delete Job Posting"
        onClose={() => setDeleteTarget(null)}
        footer={
          <>
            <button type="button" className="btn-jp-secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-jp-danger"
              onClick={() => {
                deleteJob(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Delete Posting
            </button>
          </>
        }
      >
        <p style={{margin: 0, color: 'var(--jp-text-secondary)', fontSize: '14.5px'}}>
          Are you sure you want to delete <strong>{deleteTarget?.title}</strong>? Any linked
          applications for this role will also be removed.
        </p>
      </Modal>
    </div>
  );
}
