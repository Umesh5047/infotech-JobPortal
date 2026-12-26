import {useState, useEffect} from 'react';
import {Link} from 'react-router-dom';
import {Plus, Trash2, Upload, FileText} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import Sidebar from '../components/Sidebar.jsx';
import {generateId, getInitials, getTodayIso} from '../utils/formatters.js';

export default function UserProfile() {
  const {currentUser, updateUserProfile, notify} = useApp();

  const [personal, setPersonal] = useState({
    name: '',
    headline: '',
    location: '',
    phone: '',
    bio: '',
  });
  const [skillInput, setSkillInput] = useState('');
  const [eduForm, setEduForm] = useState({school: '', degree: '', year: ''});
  const [expForm, setExpForm] = useState({role: '', company: '', duration: '', summary: ''});

  useEffect(() => {
    if (!currentUser) return;
    setPersonal({
      name: currentUser.name || '',
      headline: currentUser.headline || '',
      location: currentUser.location || '',
      phone: currentUser.phone || '',
      bio: currentUser.bio || '',
    });
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="jp-container py-5" style={{maxWidth: '600px'}}>
        <div className="jp-empty-state">
          <h3>Sign in to edit your profile</h3>
          <p>Create or sign in to a demo account to save your skills, experience, and resume details.</p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/login" className="btn-jp-primary">Sign In</Link>
            <Link to="/signup" className="btn-jp-secondary">Create Account</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSavePersonal = (event) => {
    event.preventDefault();
    if (!personal.name.trim()) {
      notify('Name cannot be empty.', 'error');
      return;
    }
    updateUserProfile(currentUser.id, personal);
  };

  const handleAddSkill = (event) => {
    event.preventDefault();
    const skill = skillInput.trim();
    if (!skill) return;
    if ((currentUser.skills || []).includes(skill)) {
      notify('Skill is already listed.', 'info');
      return;
    }
    updateUserProfile(currentUser.id, {skills: [...(currentUser.skills || []), skill]});
    setSkillInput('');
  };

  const handleRemoveSkill = (skill) => {
    updateUserProfile(currentUser.id, {
      skills: (currentUser.skills || []).filter((s) => s !== skill),
    });
  };

  const handleAddEdu = (event) => {
    event.preventDefault();
    if (!eduForm.school.trim() || !eduForm.degree.trim()) {
      notify('Enter both school and degree.', 'error');
      return;
    }
    updateUserProfile(currentUser.id, {
      education: [...(currentUser.education || []), {id: generateId('edu'), ...eduForm}],
    });
    setEduForm({school: '', degree: '', year: ''});
  };

  const handleRemoveEdu = (id) => {
    updateUserProfile(currentUser.id, {
      education: (currentUser.education || []).filter((item) => item.id !== id),
    });
  };

  const handleAddExp = (event) => {
    event.preventDefault();
    if (!expForm.role.trim() || !expForm.company.trim()) {
      notify('Enter both role and company.', 'error');
      return;
    }
    updateUserProfile(currentUser.id, {
      experience: [{id: generateId('exp'), ...expForm}, ...(currentUser.experience || [])],
    });
    setExpForm({role: '', company: '', duration: '', summary: ''});
  };

  const handleRemoveExp = (id) => {
    updateUserProfile(currentUser.id, {
      experience: (currentUser.experience || []).filter((item) => item.id !== id),
    });
  };

  const handleResumeUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      notify('Please upload a PDF, DOC, or DOCX file.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('File size must be under 5 MB.', 'error');
      return;
    }
    const kb = Math.max(1, Math.round(file.size / 1024));
    updateUserProfile(currentUser.id, {
      resume: {
        fileName: file.name,
        size: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        updatedAt: getTodayIso(),
      },
    });
  };

  return (
    <div className="jp-dash-shell">
      <Sidebar role={currentUser.role} />

      <div className="jp-dash-main">
        <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
          {currentUser.avatar ? (
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="jp-avatar-img"
              style={{width: '64px', height: '64px'}}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span
              className="jp-avatar-initials"
              style={{width: '64px', height: '64px', fontSize: '20px'}}
            >
              {getInitials(currentUser.name)}
            </span>
          )}
          <div>
            <h1 className="jp-page-title">{currentUser.name}</h1>
            <div className="jp-meta-line">
              <span>{currentUser.headline || currentUser.role}</span>
              <span className="jp-meta-sep">·</span>
              <span>{currentUser.email}</span>
            </div>
          </div>
        </div>

        <div className="d-flex flex-column gap-4" style={{maxWidth: '860px'}}>
          {/* Personal Information */}
          <div className="jp-panel">
            <div className="jp-panel-header">
              <h2 className="jp-panel-title">Personal Information</h2>
            </div>
            <div className="jp-panel-body">
              <form onSubmit={handleSavePersonal}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="prof-name" className="jp-form-label">Full name</label>
                    <input
                      id="prof-name"
                      type="text"
                      className="jp-input"
                      value={personal.name}
                      onChange={(e) => setPersonal((p) => ({...p, name: e.target.value}))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="prof-headline" className="jp-form-label">Professional headline</label>
                    <input
                      id="prof-headline"
                      type="text"
                      className="jp-input"
                      value={personal.headline}
                      onChange={(e) => setPersonal((p) => ({...p, headline: e.target.value}))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="prof-loc" className="jp-form-label">Location</label>
                    <input
                      id="prof-loc"
                      type="text"
                      className="jp-input"
                      value={personal.location}
                      onChange={(e) => setPersonal((p) => ({...p, location: e.target.value}))}
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="prof-phone" className="jp-form-label">Phone</label>
                    <input
                      id="prof-phone"
                      type="tel"
                      className="jp-input"
                      value={personal.phone}
                      onChange={(e) => setPersonal((p) => ({...p, phone: e.target.value}))}
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="prof-bio" className="jp-form-label">About / Bio</label>
                    <textarea
                      id="prof-bio"
                      className="jp-textarea"
                      value={personal.bio}
                      onChange={(e) => setPersonal((p) => ({...p, bio: e.target.value}))}
                    />
                  </div>
                </div>
                <div className="mt-3 d-flex justify-content-end">
                  <button type="submit" className="btn-jp-primary">Save Changes</button>
                </div>
              </form>
            </div>
          </div>

          {/* Skills */}
          <div className="jp-panel">
            <div className="jp-panel-header">
              <h2 className="jp-panel-title">Skills</h2>
            </div>
            <div className="jp-panel-body">
              <form onSubmit={handleAddSkill} className="d-flex gap-2 mb-3">
                <input
                  type="text"
                  className="jp-input"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add a skill (e.g. TypeScript, AWS, Figma)"
                />
                <button type="submit" className="btn-jp-secondary">
                  <Plus size={15} /> Add
                </button>
              </form>

              {(currentUser.skills || []).length === 0 ? (
                <div style={{fontSize: '13.5px', color: 'var(--jp-text-muted)'}}>
                  No skills added yet.
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {currentUser.skills.map((skill) => (
                    <span
                      key={skill}
                      className="d-inline-flex align-items-center gap-2 px-3 py-1"
                      style={{
                        backgroundColor: 'var(--jp-surface-muted)',
                        borderRadius: 'var(--jp-radius-sm)',
                        fontSize: '13.5px',
                        fontWeight: 500,
                      }}
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: 'var(--jp-text-muted)',
                          cursor: 'pointer',
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Work Experience */}
          <div className="jp-panel">
            <div className="jp-panel-header">
              <h2 className="jp-panel-title">Work Experience</h2>
            </div>
            <div className="jp-panel-body">
              {(currentUser.experience || []).map((exp) => (
                <div
                  key={exp.id}
                  className="d-flex justify-content-between gap-3 pb-3 mb-3"
                  style={{borderBottom: '1px solid var(--jp-border)'}}
                >
                  <div>
                    <div style={{fontWeight: 700, fontSize: '15px'}}>{exp.role}</div>
                    <div style={{fontSize: '13px', color: 'var(--jp-text-muted)'}}>
                      {exp.company} · {exp.duration}
                    </div>
                    {exp.summary && (
                      <p style={{fontSize: '13.5px', color: 'var(--jp-text-secondary)', margin: '6px 0 0'}}>
                        {exp.summary}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="jp-icon-btn"
                    onClick={() => handleRemoveExp(exp.id)}
                    aria-label="Remove experience"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              <form onSubmit={handleAddExp} className="row g-2">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="jp-input"
                    value={expForm.role}
                    onChange={(e) => setExpForm((p) => ({...p, role: e.target.value}))}
                    placeholder="Role title"
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="jp-input"
                    value={expForm.company}
                    onChange={(e) => setExpForm((p) => ({...p, company: e.target.value}))}
                    placeholder="Company"
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="jp-input"
                    value={expForm.duration}
                    onChange={(e) => setExpForm((p) => ({...p, duration: e.target.value}))}
                    placeholder="e.g. 2022 – Present"
                  />
                </div>
                <div className="col-12">
                  <input
                    type="text"
                    className="jp-input"
                    value={expForm.summary}
                    onChange={(e) => setExpForm((p) => ({...p, summary: e.target.value}))}
                    placeholder="Brief impact summary"
                  />
                </div>
                <div className="col-12 d-flex justify-content-end mt-2">
                  <button type="submit" className="btn-jp-secondary">
                    <Plus size={15} /> Add Experience
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Education */}
          <div className="jp-panel">
            <div className="jp-panel-header">
              <h2 className="jp-panel-title">Education</h2>
            </div>
            <div className="jp-panel-body">
              {(currentUser.education || []).map((edu) => (
                <div
                  key={edu.id}
                  className="d-flex justify-content-between gap-3 pb-3 mb-3"
                  style={{borderBottom: '1px solid var(--jp-border)'}}
                >
                  <div>
                    <div style={{fontWeight: 700, fontSize: '15px'}}>{edu.school}</div>
                    <div style={{fontSize: '13.5px', color: 'var(--jp-text-muted)'}}>
                      {edu.degree} {edu.year ? `· ${edu.year}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="jp-icon-btn"
                    onClick={() => handleRemoveEdu(edu.id)}
                    aria-label="Remove education"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              <form onSubmit={handleAddEdu} className="row g-2">
                <div className="col-md-5">
                  <input
                    type="text"
                    className="jp-input"
                    value={eduForm.school}
                    onChange={(e) => setEduForm((p) => ({...p, school: e.target.value}))}
                    placeholder="University or institution"
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="jp-input"
                    value={eduForm.degree}
                    onChange={(e) => setEduForm((p) => ({...p, degree: e.target.value}))}
                    placeholder="Degree / Major"
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="text"
                    className="jp-input"
                    value={eduForm.year}
                    onChange={(e) => setEduForm((p) => ({...p, year: e.target.value}))}
                    placeholder="Years"
                  />
                </div>
                <div className="col-12 d-flex justify-content-end mt-2">
                  <button type="submit" className="btn-jp-secondary">
                    <Plus size={15} /> Add Education
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Resume */}
          <div className="jp-panel">
            <div className="jp-panel-header">
              <h2 className="jp-panel-title">Resume Document</h2>
            </div>
            <div className="jp-panel-body">
              <label htmlFor="profile-resume" className="jp-upload-zone d-block">
                <input
                  id="profile-resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  style={{display: 'none'}}
                />
                {currentUser.resume ? (
                  <div className="d-flex flex-column align-items-center gap-1">
                    <FileText size={22} color="var(--jp-primary)" />
                    <div style={{fontWeight: 600, fontSize: '14px'}}>
                      {currentUser.resume.fileName}
                    </div>
                    <div style={{fontSize: '12.5px', color: 'var(--jp-text-muted)'}}>
                      {currentUser.resume.size} · Updated {currentUser.resume.updatedAt} · Click to replace
                    </div>
                  </div>
                ) : (
                  <div>
                    <Upload size={22} color="var(--jp-text-muted)" />
                    <div style={{fontWeight: 600, fontSize: '14px', marginTop: '6px'}}>
                      Attach your default resume (PDF, DOC, DOCX)
                    </div>
                  </div>
                )}
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
