import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-bg text-fg">
      <div className="w-full max-w-[1400px] mx-auto min-h-screen px-4 sm:px-6 lg:px-10 pb-10">
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
};

export default ProtectedRoute;
