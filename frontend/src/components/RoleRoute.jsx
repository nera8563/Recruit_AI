import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Use inside <ProtectedRoute>. Only users whose role is in `allow` can see the nested routes.
const RoleRoute = ({ allow }) => {
  const { user } = useAuth();
  return user && allow.includes(user.role) ? <Outlet /> : <Navigate to="/unauthorized" replace />;
};

export default RoleRoute;
