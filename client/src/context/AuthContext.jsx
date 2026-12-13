
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Verify existing login session
    const refreshUser = async () => {
        try {
            const response = await api.get("/auth/me");

            setUser(response.data.user);

            return response.data.user;
        } catch (error) {
            setUser(null);
            return null;
        }
    };

    // Check session when application starts
    useEffect(() => {
        const checkSession = async () => {
            await refreshUser();
            setLoading(false);
        };

        checkSession();
    }, []);

    // Logout user
    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } finally {
            setUser(null);
        }
    };

    const value = {
        user,
        setUser,
        loading,
        refreshUser,
        logout,
        isAuthenticated: Boolean(user)
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Access authentication context
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
