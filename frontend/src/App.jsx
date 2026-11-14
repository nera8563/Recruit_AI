import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { useTheme } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import RoleRoute from "./components/RoleRoute";

// public + auth
import Landing from "./pages/Landing";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

// student
import StudentDashboard from "./pages/StudentDashboard";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import MyApplications from "./pages/MyApplications";
import JobMatches from "./pages/JobMatches";
import Profile from "./pages/Profile";
import Interview from "./pages/Interview";
import FeedbackPage from "./pages/FeedbackPage";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import CareerSuggestions from "./pages/CareerSuggestions";
import StudentInterviews from "./pages/StudentInterviews";

// recruiter
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CompanyProfile from "./pages/CompanyProfile";
import MyJobs from "./pages/MyJobs";
import PostJob from "./pages/PostJob";
import EditJob from "./pages/EditJob";
import Applicants from "./pages/Applicants";
import ApplicantDetail from "./pages/ApplicantDetail";
import RecruiterInterviews from "./pages/RecruiterInterviews";

// admin
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import ManageRecruiters from "./pages/ManageRecruiters";
import ManageJobs from "./pages/ManageJobs";
import AdminAnalytics from "./pages/AdminAnalytics";

// shared
import Notifications from "./pages/Notifications";

const homeFor = { student: "/dashboard", recruiter: "/recruiter/dashboard", admin: "/admin/dashboard" };

// "/" shows the landing page to visitors and sends signed-in users to their own dashboard.
const Root = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }
  return user ? <Navigate to={homeFor[user.role] || "/dashboard"} replace /> : <Landing />;
};

function App() {
  const { theme } = useTheme();
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Root />} />

          <Route element={<PublicRoute />}>
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/notifications" element={<Notifications />} />

            <Route element={<RoleRoute allow={["student"]} />}>
              <Route path="/dashboard" element={<StudentDashboard />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route path="/applications" element={<MyApplications />} />
              <Route path="/matches" element={<JobMatches />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/interviews" element={<StudentInterviews />} />
              <Route path="/interview" element={<Interview />} />
              <Route path="/feedback/:id" element={<FeedbackPage />} />
              <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
              <Route path="/career-suggestions" element={<CareerSuggestions />} />
            </Route>

            <Route element={<RoleRoute allow={["recruiter"]} />}>
              <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
              <Route path="/recruiter/company" element={<CompanyProfile />} />
              <Route path="/recruiter/jobs" element={<MyJobs />} />
              <Route path="/recruiter/jobs/new" element={<PostJob />} />
              <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
              <Route path="/recruiter/jobs/:id/applicants" element={<Applicants />} />
              <Route path="/recruiter/applicants/:id" element={<ApplicantDetail />} />
              <Route path="/recruiter/interviews" element={<RecruiterInterviews />} />
            </Route>

            <Route element={<RoleRoute allow={["admin"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<ManageUsers />} />
              <Route path="/admin/recruiters" element={<ManageRecruiters />} />
              <Route path="/admin/jobs" element={<ManageJobs />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster theme={theme} richColors position="top-center" />
    </AuthProvider>
  );
}

export default App;
