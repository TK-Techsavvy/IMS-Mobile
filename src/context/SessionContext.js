import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";

import {
    AppState
} from "react-native";

import {
    restoreSession,
    clearSession,
    invalidateSession,
    subscribeToSessionEvents,
    getSessionVersion
} from "../services/sessionService";

// ==========================================
// CONTEXT
// ==========================================

const SessionContext = createContext(null);

// ==========================================
// PROVIDER
// ==========================================

export function SessionProvider({
    children
}) {
    const [session, setSession] =
        useState(null);

    const [ready, setReady] =
        useState(false);

    const [signingOut, setSigningOut] =
        useState(false);

    const [sessionError, setSessionError] =
        useState(null);

    const [signOutReason, setSignOutReason] =
        useState(null);

    const sessionRef = useRef(null);
    const logoutRef = useRef(null);
    const mountedRef = useRef(false);
    const checkRef = useRef(null);

    // ======================================
    // UPDATE CURRENT SESSION
    // ======================================

    const updateSession = useCallback(
        value => {
            sessionRef.current = value;

            if (mountedRef.current) {
                setSession(value);
            }
        },
        []
    );

    // ======================================
    // CHECK SESSION
    // ======================================

    const checkSession = useCallback(
        async () => {
            if (checkRef.current) {
                return checkRef.current;
            }

            const version =
                getSessionVersion();

            const task = (async () => {
                try {
                    const restored =
                        await restoreSession();

                    if (!mountedRef.current) {
                        return null;
                    }

                    if (logoutRef.current) {
                        return null;
                    }

                    if (restored) {
                        if (
                            version ===
                            getSessionVersion()
                        ) {
                            updateSession(restored);
                            setSessionError(null);
                        }

                        return restored;
                    }

                    if (sessionRef.current) {
                        updateSession(null);
                        setSignOutReason("expired");
                    }

                    return null;

                } catch {
                    if (mountedRef.current) {
                        updateSession(null);

                        setSessionError(
                            "sessionStorageError"
                        );
                    }

                    return null;

                } finally {
                    if (mountedRef.current) {
                        setReady(true);
                    }
                }
            })();

            checkRef.current = task;

            try {
                return await task;
            } finally {
                checkRef.current = null;
            }
        },
        [updateSession]
    );

    // ======================================
    // RESTORE ON APPLICATION START
    // ======================================

    useEffect(() => {
        mountedRef.current = true;

        const unsubscribe =
            subscribeToSessionEvents(event => {
                if (
                    event.type === "SIGNED_OUT"
                ) {
                    updateSession(null);

                    setSignOutReason(
                        event.reason
                    );
                }
            });

        checkSession();

        return () => {
            mountedRef.current = false;
            unsubscribe();
        };

    }, [checkSession, updateSession]);

    // ======================================
    // CHECK WHEN RETURNING TO FOREGROUND
    // ======================================

    useEffect(() => {
        const subscription =
            AppState.addEventListener(
                "change",
                nextState => {
                    if (
                        nextState === "active" &&
                        sessionRef.current
                    ) {
                        checkSession();
                    }
                }
            );

        return () => {
            subscription.remove();
        };

    }, [checkSession]);

    // ======================================
    // AUTOMATIC TOKEN EXPIRATION
    // ======================================

    useEffect(() => {
        if (!session?.expiresAt) {
            return;
        }

        const version =
            getSessionVersion();

        let timer;

        const scheduleExpiry = () => {
            const remaining =
                session.expiresAt - Date.now();

            if (remaining <= 0) {
                invalidateSession(
                    "expired",
                    version
                ).catch(() => {
                    if (mountedRef.current) {
                        setSessionError(
                            "sessionCleanupFailed"
                        );
                    }
                });

                return;
            }

            timer = setTimeout(
                scheduleExpiry,
                Math.min(
                    remaining,
                    60000
                )
            );
        };

        scheduleExpiry();

        return () => {
            clearTimeout(timer);
        };

    }, [session?.expiresAt, session?.token]);

    // ======================================
    // LOGIN SUCCESS
    // ======================================

    const completeLogin = useCallback(
        async () => {
            if (logoutRef.current) {
                return false;
            }

            try {
                const restored =
                    await restoreSession();

                if (
                    !restored ||
                    logoutRef.current
                ) {
                    setSessionError(
                        "sessionRestoreFailed"
                    );

                    return false;
                }

                updateSession(restored);

                setSessionError(null);
                setSignOutReason(null);
                setReady(true);

                return true;

            } catch {
                setSessionError(
                    "sessionRestoreFailed"
                );

                return false;
            }
        },
        [updateSession]
    );

    // ======================================
    // LOGOUT
    // ======================================

    const signOut = useCallback(
        async (reason = "logout") => {
            if (logoutRef.current) {
                return logoutRef.current;
            }

            setSigningOut(true);

            const task = (async () => {
                try {
                    await clearSession(reason);

                    setSessionError(null);

                    return true;

                } catch {
                    setSessionError(
                        "sessionCleanupFailed"
                    );

                    return false;

                } finally {
                    updateSession(null);
                    setSigningOut(false);
                }
            })();

            logoutRef.current = task;

            try {
                return await task;
            } finally {
                logoutRef.current = null;
            }
        },
        [updateSession]
    );

    // ======================================
    // CLEAR NOTICES
    // ======================================

    const dismissSessionNotice =
        useCallback(() => {
            setSignOutReason(null);
        }, []);

    const dismissSessionError =
        useCallback(() => {
            setSessionError(null);
        }, []);

    // ======================================
    // CONTEXT VALUE
    // ======================================

    return (
        <SessionContext.Provider
            value={{
                user: session?.user ?? null,

                expiresAt:
                    session?.expiresAt ?? null,

                isAuthenticated:
                    Boolean(session?.user),

                ready,
                signingOut,
                sessionError,
                signOutReason,

                completeLogin,
                signOut,
                checkSession,
                dismissSessionNotice,
                dismissSessionError
            }}
        >
            {children}
        </SessionContext.Provider>
    );
}

// ==========================================
// SESSION HOOK
// ==========================================

export function useSession() {
    const context =
        useContext(SessionContext);

    if (!context) {
        throw new Error(
            "useSession must be used inside SessionProvider."
        );
    }

    return context;
}

export default SessionContext;