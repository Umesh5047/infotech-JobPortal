# JobPortal — Professional Job Search & Recruitment Platform

A modern, responsive, **frontend-only** job search and recruitment web application built with **React**, **Bootstrap 5**, **React Router DOM**, **Recharts**, **Lucide React**, and **LocalStorage** persistence.

## Features

- **Home Page**: Hero search bar, dynamic platform metrics, 9 engineering & design categories, featured job listings, top hiring companies, benefits section, and testimonials.
- **Job Search & Discovery**: Keyword search (title, company, skill), location search, category filter, minimum salary filter, employment type & experience checkboxes, and sorting (newest, highest salary, lowest salary).
- **Job Details & Application Flow**: Complete job breakdown, company overview sidebar, similar roles, bookmarking, validated application form (email, phone, resume PDF/DOC/DOCX ≤ 5 MB check), and duplicate-application prevention.
- **Job Seeker Dashboard**: KPI metrics, application status bar chart (Recharts), status filter tabs, application details modal, withdraw confirmation, saved jobs page, and editable career profile (personal details, skills, experience, education, resume metadata).
- **Recruiter Dashboard**: Hiring pipeline analytics, applicant table with live status updates (`Applied`, `Under Review`, `Shortlisted`, `Interview`, `Rejected`, `Accepted`), and full **CRUD** management for job postings.
- **Company Profiles**: Dedicated company profile views across 9 realistic companies with open roles.
- **Admin Dashboard**: Platform-wide user & job analytics, recent activity feed, role filtering, user management, and posting moderation.
- **Light & Dark Mode**: Seamless dual-theme switching synchronized with Bootstrap 5.3 (`data-bs-theme`) and persisted in LocalStorage.

## Demo Accounts

Use the quick demo login buttons on `/login` or sign in with password **`password123`**:

| Role | Email | Password |
| --- | --- | --- |
| Job Seeker | `seeker@jobportal.com` | `password123` |
| Recruiter | `recruiter@jobportal.com` | `password123` |
| Admin | `admin@jobportal.com` | `password123` |

## Folder Structure

```text
JobPortal/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/images/
│   │   ├── components/
│   │   │   ├── ApplicationCard.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── JobCard.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   └── AppContext.jsx
│   │   ├── data/
│   │   │   └── initialData.js
│   │   ├── hooks/
│   │   │   └── useLocalStorage.js
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ApplyJob.jsx
│   │   │   ├── CompanyProfile.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── JobDetails.jsx
│   │   │   ├── Jobs.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ManageJobs.jsx
│   │   │   ├── MyApplications.jsx
│   │   │   ├── RecruiterDashboard.jsx
│   │   │   ├── SavedJobs.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── UserProfile.jsx
│   │   ├── styles/
│   │   │   ├── components.css
│   │   │   ├── dashboard.css
│   │   │   ├── global.css
│   │   │   └── home.css
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Installation & Execution (Standalone)

```bash
cd frontend
npm install
npm run dev
```

To build for production:

```bash
cd frontend
npm run build
npm run preview
```

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project in **Vercel**.
3. Set **Root Directory** to `frontend`.
4. Keep the detected **Vite** framework settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Click **Deploy**. Add a `vercel.json` rewrite rule (`{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`) inside `frontend/` so direct navigation to nested routes works seamlessly.

## Data Persistence

This application runs completely in the browser with no backend or database. All changes (new jobs, applications, saved jobs, profile edits, and theme preference) are stored in `localStorage` and can be reset anytime via **Reset Sample Data** in the footer.
