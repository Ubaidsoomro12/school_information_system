
import { useEffect, useState } from "react";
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

function Login() {
    const navigate = useNavigate();

    const {
        user,
        setUser,
        loading: authLoading,
        announceLogin
    } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Redirect authenticated users to their own dashboard
    useEffect(() => {
        if (authLoading || !user) {
            return;
        }

        const destination = dashboardRoutes[user.role?.roleId];

        if (destination) {
            navigate(destination, {
                replace: true
            });
        }
    }, [authLoading, user, navigate]);

    // Handle login
    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");

        // Wait until the existing session check finishes
        if (authLoading) {
            return;
        }

        // Prevent account switching without logging out
        if (user) {
            const destination = dashboardRoutes[user.role?.roleId];

            if (destination) {
                navigate(destination, {
                    replace: true
                });
            }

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

                setError(
                    "Your account role does not have an assigned dashboard."
                );

                return;
            }

            // Update shared authentication state
            setUser(loggedInUser);

            // Notify other browser tabs about successful login
            announceLogin();

            // Redirect to the correct role dashboard
            navigate(destination, {
                replace: true,
            });

        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Unable to connect to the server. Please try again.";

            setError(message);

        } finally {
            setLoading(false);
        }
    };

    // Prevent rendering the login form before checking the existing session
    if (authLoading) {
        return (
            <div className="auth-loading">
                <p>Verifying your secure session...</p>
            </div>
        );
    }

    return (
        <div className="login-page">

            {/* Left Information Section */}
            <section className="login-intro">
                <div className="intro-content">

                    <div className="brand-logo">
                        <div className="brand-icon">
                            <GraduationCap size={29} />
                        </div>

                        <div>
                            <h2>Modern School</h2>
                            <span>Information System</span>
                        </div>
                    </div>

                    <div className="intro-main">

                        <span className="intro-tag">
                            <ShieldCheck size={15} />
                            SMART SCHOOL MANAGEMENT
                        </span>

                        <h1>
                            Empowering
                            <br />
                            Education Through
                            <br />
                            <span>Technology.</span>
                        </h1>

                        <p>
                            A unified platform designed to simplify school administration,
                            connect people, and create better educational experiences.
                        </p>

                        <div className="intro-features">

                            <div className="intro-feature">
                                <div className="feature-icon">
                                    <BookOpen size={20} />
                                </div>

                                <div>
                                    <h4>Academic Management</h4>
                                    <span>Manage academic operations efficiently.</span>
                                </div>
                            </div>

                            <div className="intro-feature">
                                <div className="feature-icon">
                                    <Users size={20} />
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
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h4>Secure Access</h4>
                                    <span>Role-based access to authorized resources.</span>
                                </div>
                            </div>

                        </div>
                    </div>

                    <div className="intro-footer">
                        © {new Date().getFullYear()} Modern School Information System
                    </div>

                </div>
            </section>

            {/* Right Login Section */}
            <section className="login-form-section">
                <div className="login-form-wrapper">

                    <div className="mobile-brand">
                        <GraduationCap size={32} />
                        <span>Modern School</span>
                    </div>

                    <div className="login-heading">
                        <span className="welcome-label">WELCOME BACK</span>

                        <h2>Sign in to your account</h2>

                        <p>Enter your credentials to access your dashboard.</p>
                    </div>

                    <form onSubmit={handleLogin}>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>

                            <div className="input-wrapper">
                                <Mail size={19} />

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
                            <label htmlFor="password">Password</label>

                            <div className="input-wrapper">
                                <LockKeyhole size={19} />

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
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="login-error" role="alert">
                                <AlertCircle size={18} />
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
                                    <LoaderCircle className="loading-icon" size={20} />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>

                    </form>

                    <div className="login-security">
                        <ShieldCheck size={17} />
                        <span>
                            Your account is protected with secure authentication.
                        </span>
                    </div>

                    <div className="login-bottom">
                        Modern School Information System
                    </div>

                </div>
            </section>

        </div>
    );
}

export default Login;
