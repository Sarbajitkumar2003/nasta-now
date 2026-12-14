
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ allowedRole }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading">Loading account...</div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!profile) {
    return <div className="auth-loading">Account profile unavailable.</div>;
  }

  if (profile.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole === "vendor" && profile.status !== "approved") {
    return <Navigate to="/vendor/pending" replace />;
  }

  return <Outlet />;
}
