
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ allowedRoleId, children }) {
    const { user, loading } = useAuth();

    // Wait until the backend session check finishes
    if (loading) {
        return (
            <div className="auth-loading">
                <p>Verifying your secure session...</p>
            </div>
        );
    }

    // User must be logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Check actual role from MongoDB
    if (user.role?.roleId !== allowedRoleId) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
