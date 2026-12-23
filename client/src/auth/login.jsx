import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Users,
  AlertCircle,
  LoaderCircle,
  Phone,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/useAuth";

const dashboardRoutes = {
  1: "/super-admin/dashboard",
  2: "/admin/dashboard",
  3: "/hrms/dashboard",
  5: "/lms/dashboard",
  6: "/teacher/dashboard",
  7: "/student/dashboard",
  8: "/parent/dashboard",
  9: "/account-finance/dashboard",
  10: "/administration/dashboard",
  11: "/library/dashboard",
  12: "/transport/dashboard",
  13: "/examination/dashboard",
  14: "/inventory/dashboard",
  15: "/hostel/dashboard",
  17: "/sports/dashboard",
  18: "/events/dashboard",
  19: "/maintenance/dashboard",
};

// Left-side panel copy per step
const LEFT_COPY = {
  signin: {
    tag: "SMART SCHOOL MANAGEMENT",
    titleTop: "Empowering",
    titleMid: "Education Through",
    titleHighlight: "Technology.",
    desc: "A unified platform designed to simplify school administration, connect people, and create better educational experiences.",
    features: true,
  },
  forgot: {
    tag: "ACCOUNT RECOVERY",
    titleTop: "Recover Your",
    titleMid: "Account Securely",
    titleHighlight: "In Minutes.",
    desc: "Verify your registered email and phone number. We'll send a one-time password to your email to confirm it's really you.",
    features: false,
  },
  otp: {
    tag: "VERIFY IDENTITY",
    titleTop: "Check Your",
    titleMid: "Email For The",
    titleHighlight: "OTP Code.",
    desc: "Enter the 6-digit code we sent to your registered email address. It expires in 10 minutes for your security.",
    features: false,
  },
  reset: {
    tag: "SET NEW PASSWORD",
    titleTop: "Create A",
    titleMid: "Strong New",
    titleHighlight: "Password.",
    desc: "Choose a password with at least 8 characters. Make it memorable, strong, and unique to this account.",
    features: false,
  },
  success: {
    tag: "PASSWORD RESET COMPLETE",
    titleTop: "You're All",
    titleMid: "Set And Ready",
    titleHighlight: "To Go.",
    desc: "Your password has been securely updated. Sign in with your new credentials to continue to your dashboard.",
    features: false,
  },
};

function Login() {
  const navigate = useNavigate();

  const { user, setUser, loading: authLoading, announceLogin } = useAuth();

  // ─── Sign-in state ─────────────────────────────────
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ─── Reset flow state ───────────────────────────────
  // step: "signin" | "forgot" | "otp" | "reset" | "success"
  const [step, setStep] = useState("signin");

  const [resetEmail, setResetEmail] = useState("");
  const [resetPhone, setResetPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [stepLoading, setStepLoading] = useState(false);
  const [stepError, setStepError] = useState("");
  const [stepMessage, setStepMessage] = useState("");

  const [resendCooldown, setResendCooldown] = useState(0);
  const cooldownRef = useRef(null);

  // Redirect authenticated users to their own dashboard
  useEffect(() => {
    if (authLoading || !user) return;
    const destination = dashboardRoutes[user.role?.roleId];
    if (destination) navigate(destination, { replace: true });
  }, [authLoading, user, navigate]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) {
      if (cooldownRef.current) {
        clearInterval(cooldownRef.current);
        cooldownRef.current = null;
      }
      return;
    }
    cooldownRef.current = setInterval(() => {
      setResendCooldown((c) => {
        if (c <= 1) {
          if (cooldownRef.current) {
            clearInterval(cooldownRef.current);
            cooldownRef.current = null;
          }
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => {
      if (cooldownRef.current) {
        clearInterval(cooldownRef.current);
        cooldownRef.current = null;
      }
    };
  }, [resendCooldown]);

  // Clear messages when step changes
  useEffect(() => {
    setStepError("");
    setStepMessage("");
  }, [step]);

  // ────────────────────────────────────────────────────
  // Sign In
  // ────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (authLoading) return;

    if (user) {
      const destination = dashboardRoutes[user.role?.roleId];
      if (destination) navigate(destination, { replace: true });
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const loggedInUser = response.data.user;
      if (!response.data.success || !loggedInUser) {
        setError("Unable to authenticate your account.");
        return;
      }

      const roleId = loggedInUser.role?.roleId;
      const destination = dashboardRoutes[roleId];
      if (!destination) {
        await api.post("/auth/logout");
        setError("Your account role does not have an assigned dashboard.");
        return;
      }

      setUser(loggedInUser);
      announceLogin();
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to connect to the server. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ────────────────────────────────────────────────────
  // Step 1: Request OTP (email + phone)
  // ────────────────────────────────────────────────────
  const handleRequestOtp = async (e) => {
    e?.preventDefault?.();
    setStepError("");
    setStepMessage("");

    const trimmedEmail = resetEmail.trim().toLowerCase();
    const cleanedPhone = resetPhone.replace(/[\s\-()]/g, "").trim();

    if (!trimmedEmail || !cleanedPhone) {
      setStepError("Please enter both your email and phone number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStepError("Please enter a valid email address.");
      return;
    }

    try {
      setStepLoading(true);
      const res = await api.post("/auth/forgot-password", {
        email: trimmedEmail,
        phone: cleanedPhone,
      });
      if (!res.data?.success) {
        setStepError(res.data?.message || "Unable to send OTP.");
        return;
      }
      setStepMessage(
        res.data?.message || "OTP sent to your email. Please check your inbox.",
      );
      setResendCooldown(30);
      setStep("otp");
    } catch (err) {
      setStepError(
        err.response?.data?.message || "Unable to send OTP. Please try again.",
      );
    } finally {
      setStepLoading(false);
    }
  };

  // ────────────────────────────────────────────────────
  // Resend OTP (reuses request endpoint)
  // ────────────────────────────────────────────────────
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setStepError("");
    setStepMessage("");

    const trimmedEmail = resetEmail.trim().toLowerCase();
    const cleanedPhone = resetPhone.replace(/[\s\-()]/g, "").trim();

    try {
      setStepLoading(true);
      const res = await api.post("/auth/forgot-password", {
        email: trimmedEmail,
        phone: cleanedPhone,
      });
      if (!res.data?.success) {
        setStepError(res.data?.message || "Unable to resend OTP.");
        return;
      }
      setStepMessage("A new OTP has been sent to your email.");
      setOtp("");
      setResendCooldown(30);
    } catch (err) {
      setStepError(
        err.response?.data?.message ||
          "Unable to resend OTP. Please try again.",
      );
    } finally {
      setStepLoading(false);
    }
  };

  // ────────────────────────────────────────────────────
  // Step 2: Verify OTP
  // ────────────────────────────────────────────────────
  const handleVerifyOtp = async (e) => {
    e?.preventDefault?.();
    setStepError("");
    setStepMessage("");

    const trimmedEmail = resetEmail.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (!cleanOtp) {
      setStepError("Please enter the OTP sent to your email.");
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setStepError("OTP must be a 6-digit number.");
      return;
    }

    try {
      setStepLoading(true);
      const res = await api.post("/auth/verify-otp", {
        email: trimmedEmail,
        otp: cleanOtp,
      });
      if (!res.data?.success) {
        setStepError(res.data?.message || "Invalid OTP.");
        return;
      }
      setStepMessage(
        res.data?.message || "OTP verified. Please create your new password.",
      );
      setStep("reset");
    } catch (err) {
      setStepError(
        err.response?.data?.message || "Invalid OTP. Please try again.",
      );
    } finally {
      setStepLoading(false);
    }
  };

  // ────────────────────────────────────────────────────
  // Step 3: Reset password
  // ────────────────────────────────────────────────────
  const handleResetPassword = async (e) => {
    e?.preventDefault?.();
    setStepError("");
    setStepMessage("");

    const trimmedEmail = resetEmail.trim().toLowerCase();
    const cleanOtp = otp.trim();

    if (!newPassword || !confirmPassword) {
      setStepError("Please fill in both password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setStepError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setStepError("Passwords do not match.");
      return;
    }

    try {
      setStepLoading(true);
      const res = await api.post("/auth/reset-password", {
        email: trimmedEmail,
        otp: cleanOtp,
        newPassword,
        confirmPassword,
      });
      if (!res.data?.success) {
        setStepError(res.data?.message || "Unable to reset password.");
        return;
      }
      setStep("success");
    } catch (err) {
      setStepError(
        err.response?.data?.message ||
          "Unable to reset password. Please try again.",
      );
    } finally {
      setStepLoading(false);
    }
  };

  // ────────────────────────────────────────────────────
  // Navigation helpers
  // ────────────────────────────────────────────────────
  const goToForgot = () => {
    setStepError("");
    setStepMessage("");
    setResetEmail(email.trim().toLowerCase());
    setStep("forgot");
  };

  const backToSignin = () => {
    setStep("signin");
    setStepError("");
    setStepMessage("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setResetPhone("");
    setResetEmail("");
  };

  if (authLoading) {
    return (
      <div className="auth-loading">
        <p>Verifying your secure session...</p>
      </div>
    );
  }

  const copy = LEFT_COPY[step] || LEFT_COPY.signin;

  return (
    <div className={`login-page step-${step}`}>
      {/* Left Information Section */}
      <section className="login-intro">
        <div className="intro-glow intro-glow-1" />
        <div className="intro-glow intro-glow-2" />
        <div className="intro-ring" />

        <div className="intro-content">
          <div className="brand-logo">
            <div className="sidebar-brand-icon">
              <img
                src="/uploads/logos/main_logo_white.png"
                alt="School Logo"
                style={{
                  width: "100px",
                  height: "100px",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>

            <div>
              <h2>Modern School</h2>
              <span>Information System</span>
            </div>
          </div>

          <div className="intro-main">
            <span className="intro-tag">
              <ShieldCheck size={14} />
              {copy.tag}
            </span>

            <h1>
              {copy.titleTop} <br />
              {copy.titleMid} <br />
              <span>{copy.titleHighlight}</span>
            </h1>

            <p>{copy.desc}</p>

            {copy.features && (
              <div className="intro-features">
                <div className="intro-feature">
                  <div className="feature-icon">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <h4>Academic Management</h4>
                    <span>Manage academic operations efficiently.</span>
                  </div>
                </div>

                <div className="intro-feature">
                  <div className="feature-icon">
                    <Users size={18} />
                  </div>
                  <div>
                    <h4>Connected Community</h4>
                    <span>
                      Bring administrators, teachers and parents together.
                    </span>
                  </div>
                </div>

                <div className="intro-feature">
                  <div className="feature-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4>Secure Access</h4>
                    <span>Role-based access to authorized resources.</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="intro-footer">
            © {new Date().getFullYear()} All Rights Reserved By <b> " METAWAVE INNOVATIONS LTD "</b>
          </div>
        </div>
      </section>

      {/* Right Login Section */}
      <section className="login-form-section">
        <div className="login-form-wrapper">
          {/* ───────── SIGN IN ───────── */}
          {step === "signin" && (
            <>
              <div className="login-heading">
                <span className="welcome-label">WELCOME BACK</span>
                <h2>Sign in to your account</h2>
                <p>Enter your credentials to access your dashboard.</p>
              </div>

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="input-wrapper">
                    <Mail size={17} />
                    <input
                      type="email"
                      id="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-label-row">
                    <label htmlFor="password">Password</label>
                    <button
                      type="button"
                      className="forgot-link"
                      onClick={goToForgot}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="input-wrapper">
                    <LockKeyhole size={17} />
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="login-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={loading || authLoading || Boolean(user)}
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="loading-icon" size={18} />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <div className="login-security">
                <ShieldCheck size={15} />
                <span>
                  Your account is protected with secure authentication.
                </span>
              </div>

              <div className="login-bottom">
                Modern School Information System
              </div>
            </>
          )}

          {/* ───────── FORGOT PASSWORD — STEP 1 ───────── */}
          {step === "forgot" && (
            <>
              <div className="login-heading">
                <span className="welcome-label">FORGOT PASSWORD</span>
                <h2>Recover your account</h2>
                <p>
                  Enter the email and phone number registered with your account.
                </p>
              </div>

              <form onSubmit={handleRequestOtp}>
                <div className="form-group">
                  <label htmlFor="resetEmail">Email Address</label>
                  <div className="input-wrapper">
                    <Mail size={17} />
                    <input
                      type="email"
                      id="resetEmail"
                      placeholder="Enter your registered email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="resetPhone">Phone Number</label>
                  <div className="input-wrapper">
                    <Phone size={17} />
                    <input
                      type="tel"
                      id="resetPhone"
                      placeholder="Enter your registered phone number"
                      value={resetPhone}
                      onChange={(e) => setResetPhone(e.target.value)}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                {stepError && (
                  <div className="login-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{stepError}</span>
                  </div>
                )}

                {stepMessage && (
                  <div className="login-success" role="status">
                    <CheckCircle2 size={16} />
                    <span>{stepMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={stepLoading}
                >
                  {stepLoading ? (
                    <>
                      <LoaderCircle className="loading-icon" size={18} />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="back-link"
                  onClick={backToSignin}
                >
                  <ArrowLeft size={15} />
                  Back to sign in
                </button>
              </form>
            </>
          )}

          {/* ───────── OTP VERIFY — STEP 2 ───────── */}
          {step === "otp" && (
            <>
              <div className="login-heading">
                <span className="welcome-label">VERIFY OTP</span>
                <h2>Enter the 6-digit code</h2>
                <p>
                  We sent a code to <strong>{resetEmail}</strong>. It expires in
                  10 minutes.
                </p>
              </div>

              <form onSubmit={handleVerifyOtp}>
                <div className="form-group">
                  <label htmlFor="otp">One-Time Password</label>
                  <div className="input-wrapper otp-input-wrapper">
                    <KeyRound size={17} />
                    <input
                      type="text"
                      id="otp"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      placeholder="000000"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ""))
                      }
                      autoComplete="one-time-code"
                      className="otp-input"
                      required
                    />
                  </div>
                </div>

                {stepError && (
                  <div className="login-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{stepError}</span>
                  </div>
                )}

                {stepMessage && (
                  <div className="login-success" role="status">
                    <CheckCircle2 size={16} />
                    <span>{stepMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={stepLoading}
                >
                  {stepLoading ? (
                    <>
                      <LoaderCircle className="loading-icon" size={18} />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify OTP
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <div className="otp-actions">
                  <button
                    type="button"
                    className="back-link"
                    onClick={() => setStep("forgot")}
                  >
                    <ArrowLeft size={15} />
                    Change email
                  </button>
                  <button
                    type="button"
                    className="resend-link"
                    onClick={handleResendOtp}
                    disabled={resendCooldown > 0 || stepLoading}
                  >
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : "Resend OTP"}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* ───────── NEW PASSWORD — STEP 3 ───────── */}
          {step === "reset" && (
            <>
              <div className="login-heading">
                <span className="welcome-label">NEW PASSWORD</span>
                <h2>Set a new password</h2>
                <p>Create a strong password of at least 8 characters.</p>
              </div>

              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <div className="input-wrapper">
                    <LockKeyhole size={17} />
                    <input
                      type={showNewPw ? "text" : "password"}
                      id="newPassword"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPw(!showNewPw)}
                      aria-label={showNewPw ? "Hide password" : "Show password"}
                    >
                      {showNewPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <div className="input-wrapper">
                    <LockKeyhole size={17} />
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      id="confirmPassword"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPw(!showConfirmPw)}
                      aria-label={
                        showConfirmPw ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {stepError && (
                  <div className="login-error" role="alert">
                    <AlertCircle size={16} />
                    <span>{stepError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={stepLoading}
                >
                  {stepLoading ? (
                    <>
                      <LoaderCircle className="loading-icon" size={18} />
                      Resetting...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="back-link"
                  onClick={() => setStep("otp")}
                >
                  <ArrowLeft size={15} />
                  Back to OTP
                </button>
              </form>
            </>
          )}

          {/* ───────── SUCCESS — STEP 4 ───────── */}
          {step === "success" && (
            <>
              <div className="login-success-block">
                <div className="success-icon-ring">
                  <CheckCircle2 size={34} />
                </div>
                <h2>Password Reset Successful</h2>
                <p>
                  Your password has been updated. You can now sign in with your
                  new credentials.
                </p>
              </div>

              <button
                type="button"
                className="login-submit"
                onClick={backToSignin}
              >
                Back to Sign In
                <ArrowRight size={17} />
              </button>
            </>
          )}
        </div>
      </section>

      {/* Scoped layout & dynamic responsive styling */}
      <style>{`
                html, body, #root {
                    margin: 0;
                    padding: 0;
                    height: 100%;
                }

                .login-page {
                    position: fixed;
                    inset: 0;
                    display: flex;
                    width: 100vw;
                    height: 100dvh;
                    max-height: 100dvh;
                    overflow: hidden;
                    box-sizing: border-box;
                    font-family: inherit;
                    background: #fff;
                }

                .login-page *,
                .login-page *::before,
                .login-page *::after {
                    box-sizing: border-box;
                }

                /* ───────────── LEFT PANEL (Desktop) ───────────── */
                .login-intro {
                    position: relative;
                    flex: 1 1 50%;
                    min-width: 0;
                    height: 100%;
                    background: linear-gradient(
                        150deg,
                        #0e2740 0%,
                        #173a5e 52%,
                        #235a8c 100%
                    );
                    color: #fff;
                    overflow: hidden;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: clamp(24px, 4vh, 48px) clamp(28px, 4vw, 56px);
                }

                .intro-content {
                    position: relative;
                    z-index: 2;
                    width: 100%;
                    max-width: 520px;
                    height: 100%;
                    max-height: 760px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .intro-glow {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(90px);
                    pointer-events: none;
                }
                .intro-glow-1 {
                    width: 360px;
                    height: 360px;
                    background: rgba(59, 130, 246, 0.35);
                    top: -100px;
                    right: -100px;
                }
                .intro-glow-2 {
                    width: 300px;
                    height: 300px;
                    background: rgba(30, 58, 95, 0.6);
                    bottom: -80px;
                    left: -80px;
                }
                .intro-ring {
                    position: absolute;
                    width: 560px;
                    height: 560px;
                    border-radius: 50%;
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    top: -200px;
                    right: -200px;
                    pointer-events: none;
                }

                /* Brand */
                .brand-logo {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    flex-shrink: 0;
                }
                .brand-icon {
                    width: 100px;
                    height: 100px;
                    border-radius: 12px;
                    background: rgba(255, 255, 255, 0.12);
                    border: 1px solid rgba(255, 255, 255, 0.18);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #fff;
                    flex-shrink: 0;
                }
                .brand-logo h2 {
                    margin: 0;
                    font-size: 17px;
                    font-weight: 700;
                    letter-spacing: -0.2px;
                    line-height: 1.2;
                }
                .brand-logo span {
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.7);
                    display: block;
                }

                /* Main hero */
                .intro-main {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    flex: 1 1 auto;
                    padding: clamp(12px, 2.5vh, 28px) 0;
                    min-height: 0;
                }
                .intro-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 1.1px;
                    color: rgba(255, 255, 255, 0.85);
                    margin-bottom: clamp(12px, 2vh, 20px);
                    text-transform: uppercase;
                }
                .intro-main h1 {
                    margin: 0 0 clamp(12px, 2vh, 18px) 0;
                    font-size: clamp(30px, 3.8vw, 50px);
                    line-height: 1.08;
                    font-weight: 800;
                    letter-spacing: -1px;
                    color: #fff;
                }
                .intro-main h1 span {
                    color: #6fb8ff;
                }
                .intro-main > p {
                    margin: 0 0 clamp(18px, 3vh, 30px) 0;
                    font-size: clamp(13.5px, 1.4vw, 15px);
                    line-height: 1.65;
                    color: rgba(255, 255, 255, 0.78);
                    max-width: 440px;
                }

                .intro-features {
                    display: flex;
                    flex-direction: column;
                    gap: clamp(10px, 1.8vh, 16px);
                }
                .intro-feature {
                    display: flex;
                    align-items: flex-start;
                    gap: 13px;
                }
                .feature-icon {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.14);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #9fd0ff;
                    flex-shrink: 0;
                }
                .intro-feature h4 {
                    margin: 1px 0 2px 0;
                    font-size: 14px;
                    font-weight: 600;
                    color: #fff;
                    line-height: 1.3;
                }
                .intro-feature span {
                    font-size: 12.5px;
                    color: rgba(255, 255, 255, 0.72);
                    line-height: 1.45;
                    display: block;
                }

                .intro-footer {
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.55);
                    flex-shrink: 0;
                }

                /* ───────────── RIGHT PANEL (Desktop) ───────────── */
                .login-form-section {
                    flex: 1 1 25%;
                    min-width: 0;
                    height: 100%;
                    background: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: clamp(24px, 4vh, 48px) clamp(28px, 4vw, 56px);
                    overflow: hidden;
                }

                .login-form-wrapper {
                    width: 100%;
                    max-width: 400px;
                    max-height: 100%;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }

                .mobile-brand {
                    display: none;
                }

                .login-heading {
                    margin-bottom: clamp(20px, 3.2vh, 30px);
                }
                .welcome-label {
                    display: inline-block;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 1.4px;
                    color: #2563a3;
                    margin-bottom: 10px;
                }
                .login-heading h2 {
                    margin: 0 0 8px 0;
                    font-size: clamp(22px, 2.2vw, 28px);
                    font-weight: 700;
                    color: #0b1f33;
                    letter-spacing: -0.5px;
                    line-height: 1.2;
                }
                .login-heading p {
                    margin: 0;
                    font-size: 14px;
                    color: #5f7085;
                    line-height: 1.5;
                }
                .login-heading p strong {
                    color: #0b1f33;
                    word-break: break-all;
                }

                /* Form fields */
                .form-group {
                    margin-bottom: clamp(14px, 2.2vh, 20px);
                }
                .form-group label {
                    display: block;
                    font-size: 13px;
                    font-weight: 600;
                    color: #1e2a3a;
                    margin-bottom: 7px;
                }
                .form-label-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 7px;
                }
                .form-label-row label {
                    margin-bottom: 0;
                }

                .forgot-link {
                    background: none;
                    border: none;
                    padding: 0;
                    font-size: 12.5px;
                    font-weight: 600;
                    color: #2563a3;
                    cursor: pointer;
                    transition: color 0.15s ease;
                    font-family: inherit;
                }
                .forgot-link:hover {
                    color: #0f2942;
                    text-decoration: underline;
                }

                .input-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                    border: 1.5px solid #d8e0ea;
                    border-radius: 10px;
                    background: #f9fbfd;
                    padding: 0 13px;
                    height: clamp(44px, 5.6vh, 48px);
                    transition: border-color 0.15s ease, background 0.15s ease,
                        box-shadow 0.15s ease;
                }
                .input-wrapper:focus-within {
                    border-color: #2563a3;
                    background: #fff;
                    box-shadow: 0 0 0 3px rgba(37, 99, 163, 0.12);
                }
                .input-wrapper > svg:first-child {
                    color: #8a99ad;
                    flex-shrink: 0;
                    margin-right: 10px;
                }
                .input-wrapper input {
                    flex: 1;
                    min-width: 0;
                    border: none;
                    outline: none;
                    background: transparent;
                    font-size: 14px;
                    color: #0b1f33;
                    font-family: inherit;
                    height: 100%;
                    padding: 0;
                }
                .input-wrapper input::placeholder {
                    color: #9aa8b8;
                }
                .password-toggle {
                    background: none;
                    border: none;
                    padding: 6px;
                    margin-right: -6px;
                    color: #8a99ad;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 6px;
                    transition: color 0.15s ease, background 0.15s ease;
                    flex-shrink: 0;
                }
                .password-toggle:hover {
                    color: #2563a3;
                    background: rgba(37, 99, 163, 0.08);
                }

                /* OTP input */
                .otp-input-wrapper {
                    height: clamp(50px, 6.2vh, 54px);
                }
                .otp-input {
                    font-size: 22px !important;
                    font-weight: 700 !important;
                    letter-spacing: 8px;
                    text-align: center;
                    font-variant-numeric: tabular-nums;
                }
                .otp-input::placeholder {
                    letter-spacing: 8px;
                    font-weight: 600;
                    color: #c2ccd8;
                }

                .login-error {
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                    padding: 10px 12px;
                    border-radius: 8px;
                    font-size: 13px;
                    line-height: 1.45;
                    margin-bottom: 16px;
                }
                .login-error svg {
                    flex-shrink: 0;
                    margin-top: 2px;
                }

                .login-success {
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    color: #166534;
                    padding: 10px 12px;
                    border-radius: 8px;
                    font-size: 13px;
                    line-height: 1.45;
                    margin-bottom: 16px;
                }
                .login-success svg {
                    flex-shrink: 0;
                    margin-top: 2px;
                    color: #16a34a;
                }

                .login-submit {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    width: 100%;
                    height: clamp(44px, 5.6vh, 48px);
                    background: linear-gradient(135deg, #1e4b7a 0%, #2563a3 100%);
                    color: #fff;
                    border: none;
                    border-radius: 10px;
                    font-size: 14.5px;
                    font-weight: 600;
                    cursor: pointer;
                    font-family: inherit;
                    transition: transform 0.15s ease, box-shadow 0.15s ease,
                        opacity 0.15s ease;
                    box-shadow: 0 2px 8px rgba(37, 99, 163, 0.25);
                    margin-top: 4px;
                }
                .login-submit:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 4px 14px rgba(37, 99, 163, 0.35);
                }
                .login-submit:active:not(:disabled) {
                    transform: translateY(0);
                }
                .login-submit:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                .loading-icon {
                    animation: spin 0.9s linear infinite;
                }
                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                .back-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    margin-top: 14px;
                    background: none;
                    border: none;
                    padding: 0;
                    font-size: 13px;
                    font-weight: 600;
                    color: #5f7085;
                    cursor: pointer;
                    font-family: inherit;
                    transition: color 0.15s ease;
                }
                .back-link:hover {
                    color: #2563a3;
                }

                .otp-actions {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-top: 14px;
                    gap: 12px;
                    flex-wrap: wrap;
                }
                .otp-actions .back-link {
                    margin-top: 0;
                }

                .resend-link {
                    background: none;
                    border: none;
                    padding: 0;
                    font-size: 13px;
                    font-weight: 600;
                    color: #2563a3;
                    cursor: pointer;
                    font-family: inherit;
                    transition: color 0.15s ease;
                }
                .resend-link:hover:not(:disabled) {
                    text-decoration: underline;
                }
                .resend-link:disabled {
                    color: #9aa8b8;
                    cursor: not-allowed;
                }

                /* Success block */
                .login-success-block {
                    text-align: center;
                    margin-bottom: 24px;
                }
                .success-icon-ring {
                    width: 76px;
                    height: 76px;
                    margin: 0 auto 18px;
                    border-radius: 50%;
                    background: #ecfdf5;
                    border: 1.5px solid #a7f3d0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #16a34a;
                }
                .login-success-block h2 {
                    margin: 0 0 8px;
                    font-size: 22px;
                    font-weight: 700;
                    color: #0b1f33;
                }
                .login-success-block p {
                    margin: 0;
                    font-size: 14px;
                    color: #5f7085;
                    line-height: 1.55;
                }

                .login-security {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    margin-top: clamp(14px, 2.2vh, 20px);
                    font-size: 12px;
                    color: #5f7085;
                    text-align: center;
                }
                .login-security svg {
                    color: #16a34a;
                    flex-shrink: 0;
                }

                .login-bottom {
                    margin-top: clamp(16px, 2.8vh, 28px);
                    text-align: center;
                    font-size: 11.5px;
                    color: #9aa8b8;
                }

                /* Short desktop screens */
                @media (min-width: 1024px) and (max-height: 760px) {
                    .login-intro,
                    .login-form-section {
                        padding-top: 20px;
                        padding-bottom: 20px;
                    }
                    .intro-main h1 {
                        font-size: clamp(26px, 3vw, 38px);
                    }
                    .intro-main > p {
                        margin-bottom: 16px;
                    }
                    .intro-features {
                        gap: 10px;
                    }
                    .feature-icon {
                        width: 32px;
                        height: 32px;
                    }
                    .login-heading {
                        margin-bottom: 18px;
                    }
                    .form-group {
                        margin-bottom: 14px;
                    }
                    .login-security {
                        margin-top: 14px;
                    }
                    .login-bottom {
                        margin-top: 16px;
                    }
                }

                @media (min-width: 1024px) and (max-height: 640px) {
                    .login-page {
                        position: relative;
                        inset: auto;
                        height: auto;
                        min-height: 100dvh;
                        overflow: auto;
                    }
                    .login-intro,
                    .login-form-section {
                        height: auto;
                    }
                }

                /* ───────────── BELOW 1024px: TABLET & MOBILE ───────────── */
                @media (max-width: 1023px) {
                    .login-page {
                        position: relative;
                        inset: auto;
                        width: 100%;
                        height: auto;
                        min-height: 100dvh;
                        max-height: none;
                        overflow-x: hidden;
                        overflow-y: auto;
                        flex-direction: column;
                        background: #eef4fa;
                    }

                    .login-intro {
                        flex: 0 0 auto;
                        width: 100%;
                        height: auto;
                        padding: 18px 20px 18px;
                        border-radius: 0 0 20px 20px;
                        align-items: flex-start;
                        justify-content: flex-start;
                        box-shadow: 0 6px 20px rgba(14, 39, 64, 0.12);
                    }

                    .intro-content {
                        max-width: 560px;
                        width: 100%;
                        height: auto;
                        max-height: none;
                        display: flex;
                        flex-direction: column;
                        justify-content: flex-start;
                        gap: 10px;
                    }

                    .brand-logo {
                        gap: 10px;
                    }
                    .brand-icon {
                        width: 80px;
                        height: 60px;
                        border-radius: 10px;
                    }
                    .brand-logo h2 {
                        font-size: 15px;
                    }
                    .brand-logo span {
                        font-size: 11.5px;
                    }

                    .intro-main {
                        flex: 0 0 auto;
                        padding: 0;
                        min-height: 0;
                    }

                    .intro-tag {
                        display: none;
                    }

                    .intro-main h1 {
                        font-size: 20px;
                        line-height: 1.25;
                        letter-spacing: -0.3px;
                        margin: 0 0 4px 0;
                    }

                    .intro-main h1 br {
                        display: none;
                    }

                    .intro-main h1 span {
                        display: inline;
                        margin-left: 4px;
                    }

                    .intro-main > p {
                        margin: 0;
                        font-size: 12.5px;
                        line-height: 1.45;
                        max-width: 100%;
                        color: rgba(255, 255, 255, 0.82);
                    }

                    .intro-features,
                    .intro-footer {
                        display: none;
                    }

                    .intro-ring {
                        width: 240px;
                        height: 240px;
                        top: -90px;
                        right: -80px;
                    }

                    .login-form-section {
                        flex: 1 1 auto;
                        width: 100%;
                        height: auto;
                        padding: 14px 20px 32px;
                        background: transparent;
                        overflow: visible;
                        align-items: flex-start;
                    }

                    .login-form-wrapper {
                        max-width: 440px;
                        width: 100%;
                        margin: 0 auto;
                        background: #ffffff;
                        border-radius: 18px;
                        padding: 22px 22px 20px;
                        box-shadow: 0 10px 30px rgba(15, 41, 66, 0.08);
                        border: 1px solid rgba(216, 224, 234, 0.7);
                        justify-content: flex-start;
                    }

                    .login-heading {
                        margin-bottom: 18px;
                    }

                    .login-heading h2 {
                        font-size: 21px;
                    }

                    .login-heading p {
                        font-size: 13px;
                    }

                    .input-wrapper {
                        height: 46px;
                    }

                    .input-wrapper input {
                        font-size: 16px;
                    }

                    .otp-input {
                        font-size: 20px !important;
                    }

                    .login-submit {
                        height: 46px;
                        font-size: 15px;
                    }

                    .login-security {
                        margin-top: 14px;
                    }

                    .login-bottom {
                        margin-top: 12px;
                    }
                }

                /* Compact phones */
                @media (max-width: 640px) {
                    .login-intro {
                        padding: 16px 16px 16px;
                        border-radius: 0 0 18px 18px;
                    }

                    .intro-content {
                        gap: 8px;
                    }

                    .intro-main h1 {
                        font-size: 18px;
                    }

                    .intro-main > p {
                        font-size: 12px;
                    }

                    .login-form-section {
                        padding: 12px 14px 26px;
                    }

                    .login-form-wrapper {
                        padding: 20px 18px 18px;
                        border-radius: 16px;
                    }

                    .login-heading {
                        margin-bottom: 16px;
                    }

                    .login-heading h2 {
                        font-size: 19px;
                    }
                }

                @media (max-width: 360px) {
                    .login-form-wrapper {
                        padding: 16px 14px;
                    }
                    .form-label-row {
                        flex-wrap: wrap;
                        gap: 4px;
                    }
                    .otp-actions {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 8px;
                    }
                }

                /* Landscape phones */
                @media (max-width: 1023px) and (max-height: 500px) and (orientation: landscape) {
                    .login-page {
                        flex-direction: row;
                    }
                    .login-intro {
                        display: none;
                    }
                    .login-form-section {
                        align-items: center;
                        padding: 16px;
                    }
                    .login-form-wrapper {
                        margin: 0 auto;
                    }
                }
            `}</style>
    </div>
  );
}

export default Login;
