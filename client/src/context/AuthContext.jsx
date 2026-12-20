
import {
    createContext,
    useEffect,
    useRef,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const authChannelRef = useRef(null);

    // Verify the current login session with the backend
    const refreshUser = async () => {
        try {
            const response = await api.get("/auth/me");

            setUser(response.data.user);

            return response.data.user;
        } catch {
            setUser(null);

            return null;
        }
    };

    // Initialize communication between browser tabs
    useEffect(() => {
        if (typeof BroadcastChannel === "undefined") {
            return undefined;
        }

        const channel = new BroadcastChannel("modern-school-auth");

        authChannelRef.current = channel;

        channel.onmessage = async (event) => {
            // Another tab successfully logged out
            if (event.data?.type === "LOGOUT") {
                setUser(null);
            }

            // Another tab successfully logged in
            if (event.data?.type === "LOGIN") {
                try {
                    const response = await api.get("/auth/me");

                    setUser(response.data.user);
                } catch {
                    setUser(null);
                }
            }
        };

        return () => {
            channel.close();
            authChannelRef.current = null;
        };
    }, []);

    // Check existing session when the application starts
    useEffect(() => {
        const checkSession = async () => {
            await refreshUser();

            setLoading(false);
        };

        checkSession();
    }, []);

    // Notify other tabs after a successful login
    const announceLogin = () => {
        authChannelRef.current?.postMessage({
            type: "LOGIN"
        });
    };

    // Logout from the backend and synchronize all browser tabs
    const logout = async () => {
        await api.post("/auth/logout");

        setUser(null);

        authChannelRef.current?.postMessage({
            type: "LOGOUT"
        });
    };

    const value = {
        user,
        setUser,
        loading,
        refreshUser,
        announceLogin,
        logout,
        isAuthenticated: Boolean(user)
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthContext;
