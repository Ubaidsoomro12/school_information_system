
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function ProtectedRoute({ allowedRoleId, children }) {
    const { user, loading } = useAuth();

    // Wait for backend authentication
    if (loading) {
        return (
            <div className="auth-loading">
                <p>Verifying your secure session...</p>
            </div>
        );
    }

    // Authentication is required for every protected page
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Enforce role restrictions only when a role ID is specified
    if (
        allowedRoleId !== undefined &&
        user.role?.roleId !== allowedRoleId
    ) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
