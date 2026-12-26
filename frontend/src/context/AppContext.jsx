import {createContext, useContext, useState, useEffect, useCallback} from 'react';
import {
  INITIAL_COMPANIES,
  INITIAL_USERS,
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_SAVED_JOBS,
  INITIAL_ACTIVITIES,
} from '../data/initialData.js';
import {useLocalStorage} from '../hooks/useLocalStorage.js';
import {generateId, getTodayIso} from '../utils/formatters.js';

const AppContext = createContext(null);

const STORAGE_PREFIX = 'jobportal_v1_';

export function AppProvider({children}) {
  const [companies, setCompanies] = useLocalStorage(`${STORAGE_PREFIX}companies`, INITIAL_COMPANIES);
  const [users, setUsers] = useLocalStorage(`${STORAGE_PREFIX}users`, INITIAL_USERS);
  const [jobs, setJobs] = useLocalStorage(`${STORAGE_PREFIX}jobs`, INITIAL_JOBS);
  const [applications, setApplications] = useLocalStorage(`${STORAGE_PREFIX}applications`, INITIAL_APPLICATIONS);
  const [savedJobsMap, setSavedJobsMap] = useLocalStorage(`${STORAGE_PREFIX}saved`, INITIAL_SAVED_JOBS);
  const [activities, setActivities] = useLocalStorage(`${STORAGE_PREFIX}activities`, INITIAL_ACTIVITIES);
  const [currentUserId, setCurrentUserId] = useLocalStorage(`${STORAGE_PREFIX}session`, null);
  const [theme, setTheme] = useLocalStorage(`${STORAGE_PREFIX}theme`, 'light');
  const [toasts, setToasts] = useState([]);

  const currentUser = users.find((u) => u.id === currentUserId) || null;
  const savedJobIds = currentUser ? savedJobsMap[currentUser.id] || [] : savedJobsMap['guest'] || [];

  // Sync theme attributes across documentElement for both custom CSS and Bootstrap 5.3
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'info') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), {id, message, type}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const logActivity = useCallback(
    (text) => {
      setActivities((prev) => [
        {id: generateId('act'), text, date: getTodayIso()},
        ...prev.slice(0, 29),
      ]);
    },
    [setActivities]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  // Auth actions
  const login = useCallback(
    (email, password) => {
      const normalized = String(email).trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found || found.password !== password) {
        return {ok: false, error: 'Invalid email or password. Try one of the demo accounts below.'};
      }
      setCurrentUserId(found.id);
      notify(`Welcome back, ${found.name}.`, 'success');
      return {ok: true, user: found};
    },
    [users, setCurrentUserId, notify]
  );

  const demoLogin = useCallback(
    (role) => {
      const found = users.find((u) => u.role === role);
      if (!found) return {ok: false, error: 'Demo account not found.'};
      setCurrentUserId(found.id);
      notify(`Signed in as ${found.name} (${role}).`, 'success');
      return {ok: true, user: found};
    },
    [users, setCurrentUserId, notify]
  );

  const signup = useCallback(
    ({name, email, password, role}) => {
      const normalized = String(email).trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return {ok: false, error: 'An account with this email already exists.'};
      }
      let companyId = undefined;
      if (role === 'recruiter') {
        companyId = companies[0]?.id || 'comp-1';
      }
      const newUser = {
        id: generateId('user'),
        name: name.trim(),
        email: normalized,
        password,
        role: role === 'recruiter' ? 'recruiter' : 'seeker',
        companyId,
        avatar: '',
        headline: role === 'recruiter' ? 'Technical Recruiter' : 'Software Developer',
        location: 'Remote',
        phone: '',
        bio: '',
        skills: [],
        education: [],
        experience: [],
        resume: null,
        createdAt: getTodayIso(),
      };
      setUsers((prev) => [newUser, ...prev]);
      setCurrentUserId(newUser.id);
      logActivity(`New ${newUser.role} registered: ${newUser.name}`);
      notify('Account created successfully.', 'success');
      return {ok: true, user: newUser};
    },
    [users, companies, setUsers, setCurrentUserId, logActivity, notify]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    notify('You have been signed out.', 'info');
  }, [setCurrentUserId, notify]);

  // Saved Jobs
  const toggleSaveJob = useCallback(
    (jobId) => {
      const bucket = currentUser ? currentUser.id : 'guest';
      const existing = savedJobsMap[bucket] || [];
      const isSaved = existing.includes(jobId);
      const updated = isSaved ? existing.filter((id) => id !== jobId) : [jobId, ...existing];
      setSavedJobsMap((prev) => ({...prev, [bucket]: updated}));
      notify(isSaved ? 'Removed from saved jobs.' : 'Job saved to your list.', 'info');
    },
    [currentUser, savedJobsMap, setSavedJobsMap, notify]
  );

  const isJobSaved = useCallback((jobId) => savedJobIds.includes(jobId), [savedJobIds]);

  // Jobs CRUD
  const createJob = useCallback(
    (jobInput) => {
      let company = companies.find(
        (c) => c.name.toLowerCase() === jobInput.companyName.trim().toLowerCase()
      );
      if (!company) {
        const initials = jobInput.companyName
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('') || 'CO';
        company = {
          id: generateId('comp'),
          name: jobInput.companyName.trim(),
          initials,
          brandColor: '#1d4ed8',
          brandBg: 'rgba(29, 78, 216, 0.1)',
          industry: jobInput.category || 'Technology',
          location: jobInput.location.trim(),
          website: 'https://company.example',
          size: '50–200 employees',
          founded: '2022',
          description: `${jobInput.companyName.trim()} is hiring talented professionals through JobPortal.`,
        };
        setCompanies((prev) => [company, ...prev]);
      }

      const newJob = {
        id: generateId('job'),
        title: jobInput.title.trim(),
        companyId: company.id,
        companyName: company.name,
        recruiterId: currentUser?.id || 'user-recruiter-1',
        category: jobInput.category || 'Software Development',
        location: jobInput.location.trim(),
        workMode: jobInput.workMode || 'Hybrid',
        employmentType: jobInput.employmentType || 'Full-time',
        experienceLevel: jobInput.experienceLevel || 'Mid Level',
        salaryMin: Number(jobInput.salaryMin) || 0,
        salaryMax: Number(jobInput.salaryMax) || 0,
        postedDate: getTodayIso(),
        deadline: jobInput.deadline || '',
        status: 'Active',
        featured: Boolean(jobInput.featured),
        description: jobInput.description.trim(),
        responsibilities: jobInput.responsibilities?.length
          ? jobInput.responsibilities
          : ['Collaborate across engineering and product teams to deliver high-impact features.'],
        qualifications: jobInput.qualifications?.length
          ? jobInput.qualifications
          : ['Proven experience relevant to the role and strong communication skills.'],
        skills: Array.isArray(jobInput.skills)
          ? jobInput.skills
          : String(jobInput.skills || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
      };
      setJobs((prev) => [newJob, ...prev]);
      logActivity(`New job posted: ${newJob.title} at ${newJob.companyName}`);
      notify('Job posting published.', 'success');
      return newJob;
    },
    [companies, currentUser, setCompanies, setJobs, logActivity, notify]
  );

  const updateJob = useCallback(
    (jobId, updates) => {
      setJobs((prev) =>
        prev.map((job) => {
          if (job.id !== jobId) return job;
          const skills = Array.isArray(updates.skills)
            ? updates.skills
            : typeof updates.skills === 'string'
              ? updates.skills
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : job.skills;
          return {
            ...job,
            ...updates,
            salaryMin: updates.salaryMin !== undefined ? Number(updates.salaryMin) : job.salaryMin,
            salaryMax: updates.salaryMax !== undefined ? Number(updates.salaryMax) : job.salaryMax,
            skills,
          };
        })
      );
      logActivity(`Updated job posting: ${updates.title || jobId}`);
      notify('Job posting updated.', 'success');
    },
    [setJobs, logActivity, notify]
  );

  const deleteJob = useCallback(
    (jobId) => {
      const target = jobs.find((j) => j.id === jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setApplications((prev) => prev.filter((a) => a.jobId !== jobId));
      logActivity(`Deleted job posting: ${target?.title || jobId}`);
      notify('Job posting deleted.', 'info');
    },
    [jobs, setJobs, setApplications, logActivity, notify]
  );

  const toggleJobStatus = useCallback(
    (jobId) => {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId
            ? {...job, status: job.status === 'Active' ? 'Closed' : 'Active'}
            : job
        )
      );
      notify('Job status updated.', 'info');
    },
    [setJobs, notify]
  );

  // Applications
  const hasApplied = useCallback(
    (jobId, userIdOverride) => {
      const uid = userIdOverride || currentUser?.id;
      if (!uid) return false;
      return applications.some((app) => app.jobId === jobId && app.userId === uid);
    },
    [applications, currentUser]
  );

  const submitApplication = useCallback(
    (appInput) => {
      const applicantId = currentUser?.id || `guest-${appInput.email.trim().toLowerCase()}`;
      const duplicate = applications.some(
        (a) =>
          a.jobId === appInput.jobId &&
          (a.userId === applicantId ||
            a.email.toLowerCase() === appInput.email.trim().toLowerCase())
      );
      if (duplicate) {
        return {ok: false, error: 'You have already submitted an application for this position.'};
      }
      const newApp = {
        id: generateId('app'),
        jobId: appInput.jobId,
        userId: applicantId,
        fullName: appInput.fullName.trim(),
        email: appInput.email.trim().toLowerCase(),
        phone: appInput.phone.trim(),
        skills: appInput.skills.trim(),
        experience: appInput.experience.trim(),
        coverLetter: appInput.coverLetter.trim(),
        resumeName: appInput.resumeName,
        resumeSize: appInput.resumeSize,
        appliedDate: getTodayIso(),
        status: 'Applied',
      };
      setApplications((prev) => [newApp, ...prev]);
      const job = jobs.find((j) => j.id === appInput.jobId);
      logActivity(`${newApp.fullName} applied for ${job?.title || 'a role'}`);
      notify('Application submitted successfully.', 'success');
      return {ok: true, application: newApp};
    },
    [applications, currentUser, jobs, setApplications, logActivity, notify]
  );

  const withdrawApplication = useCallback(
    (applicationId) => {
      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      logActivity('Application withdrawn by candidate.');
      notify('Application withdrawn.', 'info');
    },
    [setApplications, logActivity, notify]
  );

  const updateApplicationStatus = useCallback(
    (applicationId, status) => {
      const target = applications.find((a) => a.id === applicationId);
      setApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? {...app, status} : app))
      );
      if (target) {
        logActivity(`${target.fullName}'s application updated to ${status}`);
      }
      notify(`Applicant status updated to ${status}.`, 'success');
    },
    [applications, setApplications, logActivity, notify]
  );

  // User Profile & Admin User management
  const updateUserProfile = useCallback(
    (userId, updates) => {
      setUsers((prev) => prev.map((u) => (u.id === userId ? {...u, ...updates} : u)));
      notify('Profile changes saved.', 'success');
    },
    [setUsers, notify]
  );

  const deleteUserByAdmin = useCallback(
    (userId) => {
      if (currentUser?.id === userId) {
        notify('You cannot delete your currently active account.', 'error');
        return;
      }
      const target = users.find((u) => u.id === userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      logActivity(`Admin removed user: ${target?.name || userId}`);
      notify('User removed.', 'info');
    },
    [currentUser, users, setUsers, logActivity, notify]
  );

  const resetDemoData = useCallback(() => {
    setCompanies(INITIAL_COMPANIES);
    setUsers(INITIAL_USERS);
    setJobs(INITIAL_JOBS);
    setApplications(INITIAL_APPLICATIONS);
    setSavedJobsMap(INITIAL_SAVED_JOBS);
    setActivities(INITIAL_ACTIVITIES);
    notify('Sample data restored to defaults.', 'info');
  }, [setCompanies, setUsers, setJobs, setApplications, setSavedJobsMap, setActivities, notify]);

  const value = {
    companies,
    users,
    jobs,
    applications,
    activities,
    currentUser,
    savedJobIds,
    theme,
    toasts,
    toggleTheme,
    notify,
    dismissToast,
    login,
    demoLogin,
    signup,
    logout,
    toggleSaveJob,
    isJobSaved,
    createJob,
    updateJob,
    deleteJob,
    toggleJobStatus,
    hasApplied,
    submitApplication,
    withdrawApplication,
    updateApplicationStatus,
    updateUserProfile,
    deleteUserByAdmin,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
