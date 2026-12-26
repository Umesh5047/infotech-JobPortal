import {useEffect} from 'react';
import {BrowserRouter, Routes, Route, useLocation, Navigate} from 'react-router-dom';
import {AppProvider} from './context/AppContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ToastContainer from './components/ToastContainer.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetails from './pages/JobDetails.jsx';
import ApplyJob from './pages/ApplyJob.jsx';
import SavedJobs from './pages/SavedJobs.jsx';
import MyApplications from './pages/MyApplications.jsx';
import UserProfile from './pages/UserProfile.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import ManageJobs from './pages/ManageJobs.jsx';
import CompanyProfile from './pages/CompanyProfile.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

const DASHBOARD_ROUTES = [
  '/applications',
  '/saved',
  '/profile',
  '/recruiter',
  '/manage-jobs',
  '/admin',
];

function ScrollToTop() {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const {pathname} = useLocation();
  const isDashboard = DASHBOARD_ROUTES.some((prefix) => pathname.startsWith(prefix));

  return (
    <>
      <ScrollToTop />
      <Navbar />
      <ToastContainer />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/apply/:id" element={<ApplyJob />} />
          <Route path="/saved" element={<SavedJobs />} />
          <Route path="/applications" element={<MyApplications />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/recruiter" element={<RecruiterDashboard />} />
          <Route path="/manage-jobs" element={<ManageJobs />} />
          <Route path="/company/:id" element={<CompanyProfile />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isDashboard && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}
