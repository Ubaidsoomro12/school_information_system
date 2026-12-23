import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────
const IDLE_TIMEOUT_MS = 60 * 60 * 1000;      // 1 hour of inactivity
const WATCHDOG_INTERVAL_MS = 30 * 1000;      // check every 30 seconds
const ACTIVITY_THROTTLE_MS = 5 * 1000;       // record activity max once per 5s

const ACTIVITY_STORAGE_KEY = "msis:lastActivityAt";
const LOGOUT_SIGNAL_KEY = "msis:logoutSignal";
const LOGIN_SIGNAL_KEY = "msis:loginSignal";
const BROADCAST_CHANNEL = "modern-school-auth";

const ACTIVITY_EVENTS = [
    "mousemove",
    "mousedown",
    "keydown",
    "scroll",
    "touchstart",
    "click"
];

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const authChannelRef = useRef(null);
    const idleTimerRef = useRef(null);
    const lastActivityWriteRef = useRef(0);
    const logoutInFlightRef = useRef(false);

    // ─────────────────────────────────────────────
    // Clear local auth state (no backend call)
    // ─────────────────────────────────────────────
    const clearLocalState = useCallback(() => {
        setUser(null);
        try {
            localStorage.removeItem(ACTIVITY_STORAGE_KEY);
        } catch (e) {
            // ignore
        }
    }, []);

    // ─────────────────────────────────────────────
    // Refresh user from backend
    // ─────────────────────────────────────────────
    const refreshUser = useCallback(async () => {
        try {
            const response = await api.get("/auth/me");

            setUser(response.data.user);

            return response.data.user;
        } catch {
            setUser(null);

            return null;
        }
    }, []);

    // ─────────────────────────────────────────────
    // Broadcast logout to other tabs
    // ─────────────────────────────────────────────
    const broadcastLogout = useCallback(() => {
        try {
            authChannelRef.current?.postMessage({ type: "LOGOUT" });
        } catch (e) {
            // ignore
        }
        try {
            localStorage.setItem(LOGOUT_SIGNAL_KEY, String(Date.now()));
        } catch (e) {
            // ignore
        }
    }, []);

    // ─────────────────────────────────────────────
    // Logout (race-safe, backend + local + broadcast)
    // ─────────────────────────────────────────────
    const logout = useCallback(async () => {
        if (logoutInFlightRef.current) return;
        logoutInFlightRef.current = true;

        try {
            // Best-effort backend logout
            try {
                await api.post("/auth/logout");
            } catch (err) {
                // Session may already be expired or revoked — ignore
            }
        } finally {
            clearLocalState();
            broadcastLogout();
            logoutInFlightRef.current = false;
        }
    }, [clearLocalState, broadcastLogout]);

    // ─────────────────────────────────────────────
    // Record user activity (throttled)
    // ─────────────────────────────────────────────
    const recordActivity = useCallback(() => {
        const now = Date.now();
        if (now - lastActivityWriteRef.current < ACTIVITY_THROTTLE_MS) {
            return;
        }
        lastActivityWriteRef.current = now;
        try {
            localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
        } catch (e) {
            // ignore
        }
    }, []);

    // ─────────────────────────────────────────────
    // Cross-tab communication channel
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (typeof BroadcastChannel === "undefined") {
            return undefined;
        }

        const channel = new BroadcastChannel(BROADCAST_CHANNEL);
        authChannelRef.current = channel;

        channel.onmessage = async (event) => {
            // Another tab logged out
            if (event.data?.type === "LOGOUT") {
                setUser(null);
            }

            // Another tab logged in — pick up the session cookie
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

    // ─────────────────────────────────────────────
    // Storage-event fallback for browsers without BroadcastChannel
    // ─────────────────────────────────────────────
    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === LOGOUT_SIGNAL_KEY && e.newValue) {
                setUser(null);
            }
            if (e.key === LOGIN_SIGNAL_KEY && e.newValue) {
                api
                    .get("/auth/me")
                    .then((res) => {
                        if (res.data?.user) {
                            setUser(res.data.user);
                        }
                    })
                    .catch(() => {});
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    // ─────────────────────────────────────────────
    // Initial session check
    // ─────────────────────────────────────────────
    useEffect(() => {
        const checkSession = async () => {
            await refreshUser();
            setLoading(false);
        };

        checkSession();
    }, [refreshUser]);

    // ─────────────────────────────────────────────
    // Announce login to other tabs
    // ─────────────────────────────────────────────
    const announceLogin = useCallback(() => {
        try {
            authChannelRef.current?.postMessage({ type: "LOGIN" });
        } catch (e) {
            // ignore
        }
        try {
            localStorage.setItem(LOGIN_SIGNAL_KEY, String(Date.now()));
        } catch (e) {
            // ignore
        }
    }, []);

    // ─────────────────────────────────────────────
    // Idle watchdog — logs out after 1h of inactivity
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (!user) {
            if (idleTimerRef.current) {
                clearInterval(idleTimerRef.current);
                idleTimerRef.current = null;
            }
            return undefined;
        }

        // Seed activity timestamp if missing
        try {
            const existing = Number(localStorage.getItem(ACTIVITY_STORAGE_KEY));
            if (!existing) {
                localStorage.setItem(
                    ACTIVITY_STORAGE_KEY,
                    String(Date.now())
                );
            }
        } catch (e) {
            // ignore
        }

        idleTimerRef.current = setInterval(() => {
            let lastActivity = Date.now();
            try {
                const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY);
                if (raw) {
                    lastActivity = Number(raw) || Date.now();
                }
            } catch (e) {
                // ignore
            }

            if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
                logout();
            }
        }, WATCHDOG_INTERVAL_MS);

        return () => {
            if (idleTimerRef.current) {
                clearInterval(idleTimerRef.current);
                idleTimerRef.current = null;
            }
        };
    }, [user, logout]);

    // ─────────────────────────────────────────────
    // Activity listeners
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (!user) return undefined;

        const handler = () => recordActivity();

        for (const evt of ACTIVITY_EVENTS) {
            window.addEventListener(evt, handler, { passive: true });
        }

        return () => {
            for (const evt of ACTIVITY_EVENTS) {
                window.removeEventListener(evt, handler);
            }
        };
    }, [user, recordActivity]);

    // ─────────────────────────────────────────────
    // Global 401 interceptor — expire session across browsers
    // ─────────────────────────────────────────────
    useEffect(() => {
        const interceptorId = api.interceptors.response.use(
            (response) => response,
            (error) => {
                const status = error?.response?.status;
                const code = error?.response?.data?.code;

                if (
                    status === 401 ||
                    code === "TOKEN_EXPIRED" ||
                    code === "TOKEN_REVOKED" ||
                    code === "TOKEN_INVALID" ||
                    code === "USER_NOT_FOUND" ||
                    code === "NO_TOKEN"
                ) {
                    setUser(null);
                }
                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptorId);
        };
    }, []);

    // ─────────────────────────────────────────────
    // Wrap setUser so activity is seeded on login
    // ─────────────────────────────────────────────
    const handleSetUser = useCallback((nextUser) => {
        setUser(nextUser);
        if (nextUser) {
            try {
                localStorage.setItem(
                    ACTIVITY_STORAGE_KEY,
                    String(Date.now())
                );
            } catch (e) {
                // ignore
            }
        }
    }, []);

    const value = useMemo(
        () => ({
            user,
            setUser: handleSetUser,
            loading,
            refreshUser,
            announceLogin,
            logout,
            isAuthenticated: Boolean(user)
        }),
        [user, handleSetUser, loading, refreshUser, announceLogin, logout]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return ctx;
}

export default AuthContext;