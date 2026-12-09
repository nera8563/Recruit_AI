import { lazy, Suspense } from "react";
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
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const NotFound = lazy(() => import("./pages/NotFound"));

// student
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const Jobs = lazy(() => import("./pages/Jobs"));
const JobDetails = lazy(() => import("./pages/JobDetails"));
const MyApplications = lazy(() => import("./pages/MyApplications"));
const JobMatches = lazy(() => import("./pages/JobMatches"));
const Profile = lazy(() => import("./pages/Profile"));
const Interview = lazy(() => import("./pages/Interview"));
const FeedbackPage = lazy(() => import("./pages/FeedbackPage"));
const ResumeAnalyzer = lazy(() => import("./pages/ResumeAnalyzer"));
const CareerSuggestions = lazy(() => import("./pages/CareerSuggestions"));
const InterviewQuestions = lazy(() => import("./pages/InterviewQuestions"));
const StudentInterviews = lazy(() => import("./pages/StudentInterviews"));

// recruiter
const RecruiterDashboard = lazy(() => import("./pages/RecruiterDashboard"));
const CompanyProfile = lazy(() => import("./pages/CompanyProfile"));
const MyJobs = lazy(() => import("./pages/MyJobs"));
const PostJob = lazy(() => import("./pages/PostJob"));
const EditJob = lazy(() => import("./pages/EditJob"));
const Applicants = lazy(() => import("./pages/Applicants"));
const ApplicantDetail = lazy(() => import("./pages/ApplicantDetail"));
const RecruiterInterviews = lazy(() => import("./pages/RecruiterInterviews"));

// admin
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ManageUsers = lazy(() => import("./pages/ManageUsers"));
const ManageRecruiters = lazy(() => import("./pages/ManageRecruiters"));
const ManageJobs = lazy(() => import("./pages/ManageJobs"));
const AdminAnalytics = lazy(() => import("./pages/AdminAnalytics"));

// shared
const Notifications = lazy(() => import("./pages/Notifications"));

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
        <Suspense fallback={<div className="min-h-screen bg-bg flex items-center justify-center"><div className="spinner" /></div>}>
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
              <Route path="/interview-questions" element={<InterviewQuestions />} />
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
        </Suspense>
      </BrowserRouter>
      <Toaster theme={theme} richColors position="top-center" />
    </AuthProvider>
  );
}

export default App;
