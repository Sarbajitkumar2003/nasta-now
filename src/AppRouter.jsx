
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { logoutUser } from "./authService";
import ProtectedRoute from "./ProtectedRoute";
import AuthPages from "./AuthPages";
import App from "./App";

function Dashboard({ role }) {
  const { profile } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logoutUser();
    navigate("/");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{role === "vendor" ? "Vendor Dashboard" : "Customer Dashboard"}</h1>
        <p>Welcome, {profile?.name || "User"}!</p>
        <p>Your account is connected to NASTA NOW.</p>
        <button className="auth-submit" onClick={handleLogout}>
          Logout
        </button>
        <Link className="auth-home" to="/">Back to Home</Link>
      </div>
    </div>
  );
}

function VendorPending() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="auth-loading">Loading account...</div>;
  if (!user) return <Navigate to="/vendor/login" replace />;
  if (!profile || profile.role !== "vendor") return <Navigate to="/" replace />;
  if (profile.status === "approved") return <Navigate to="/vendor/dashboard" replace />;

  async function handleLogout() {
    await logoutUser();
    navigate("/");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Vendor Application</h1>
        <p>
          {profile.status === "rejected"
            ? "Your vendor application was rejected. Please contact support."
            : "Your vendor account is awaiting approval."}
        </p>
        <button className="auth-submit" onClick={handleLogout}>Logout</button>
        <Link className="auth-home" to="/">Back to Home</Link>
      </div>
    </div>
  );
}

export default function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />

          <Route path="/customer/login" element={<AuthPages role="customer" mode="login" />} />
          <Route path="/customer/signup" element={<AuthPages role="customer" mode="signup" />} />

          <Route path="/vendor/login" element={<AuthPages role="vendor" mode="login" />} />
          <Route path="/vendor/signup" element={<AuthPages role="vendor" mode="signup" />} />

          <Route path="/vendor/pending" element={<VendorPending />} />

          <Route element={<ProtectedRoute allowedRole="customer" />}>
            <Route path="/customer/dashboard" element={<Dashboard role="customer" />} />
          </Route>

          <Route element={<ProtectedRoute allowedRole="vendor" />}>
            <Route path="/vendor/dashboard" element={<Dashboard role="vendor" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
