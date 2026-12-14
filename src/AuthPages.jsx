
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  registerUser,
  loginUser,
  resetUserPassword
} from "./authService";
import "./AuthPages.css";

export default function AuthPages({ role, mode }) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState("");
  const [openingTime, setOpeningTime] = useState("");
  const [closingTime, setClosingTime] = useState("");
  const [location, setLocation] = useState(null);

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const isVendor = role === "vendor";
  const isSignup = mode === "signup";

  async function getLocation() {
    setMessage("");

    if (!navigator.geolocation) {
      setMessage("Location is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setMessage("Shop location captured successfully.");
      },
      () => {
        setMessage("Location permission denied or unavailable.");
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      if (isSignup) {
        const result = await registerUser({
          name,
          email,
          phone,
          password,
          role,
          vendorDetails: isVendor
            ? {
                shopName,
                address,
                category,
                openingTime,
                closingTime,
                location
              }
            : undefined
        });

        if (result.status === "pending") {
          navigate("/vendor/pending");
        } else {
          navigate("/customer/dashboard");
        }
      } else {
        await loginUser({
          email,
          password,
          expectedRole: role
        });

        navigate(
          isVendor ? "/vendor/dashboard" : "/customer/dashboard"
        );
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setMessage("Please enter your email first.");
      return;
    }

    try {
      await resetUserPassword(email);
      setMessage("Password reset email sent. Check your inbox.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          NASTA NOW
        </Link>

        <h1>
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>

        <p className="auth-subtitle">
          {isVendor
            ? "Register your local food shop with NASTA NOW."
            : "Discover fresh breakfast near you."}
        </p>

        <div className="auth-role">
          {isVendor ? "VENDOR ACCOUNT" : "CUSTOMER ACCOUNT"}
        </div>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <label>Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />

              <label>Phone Number</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
              />

              {isVendor && (
                <>
                  <label>Shop Name</label>
                  <input
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Enter your shop name"
                  />

                  <label>Shop Address</label>
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter complete shop address"
                  />

                  <label>Food Category</label>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Select category</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Odia Breakfast">Odia Breakfast</option>
                    <option value="Tea & Snacks">Tea & Snacks</option>
                    <option value="Healthy Food">Healthy Food</option>
                    <option value="Other">Other</option>
                  </select>

                  <label>Opening Time</label>
                  <input
                    required
                    type="time"
                    value={openingTime}
                    onChange={(e) => setOpeningTime(e.target.value)}
                  />

                  <label>Closing Time</label>
                  <input
                    required
                    type="time"
                    value={closingTime}
                    onChange={(e) => setClosingTime(e.target.value)}
                  />

                  <button
                    type="button"
                    className="forgot-button"
                    onClick={getLocation}
                  >
                    Capture Shop GPS Location
                  </button>

                  <p className="auth-subtitle">
                    {location
                      ? "Shop GPS location captured."
                      : "GPS location is required for shop registration."}
                  </p>
                </>
              )}
            </>
          )}

          <label>Email Address</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />

          <label>Password</label>
          <input
            required
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />

          {!isSignup && (
            <button
              type="button"
              className="forgot-button"
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>
          )}

          {message && (
            <p className="auth-message">{message}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={
              busy || (isSignup && isVendor && !location)
            }
          >
            {busy
              ? "Please wait..."
              : isSignup
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <Link to={`/${role}/${isSignup ? "login" : "signup"}`}>
            {isSignup ? "Login" : "Sign Up"}
          </Link>
        </p>

        <Link to="/" className="auth-home">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
