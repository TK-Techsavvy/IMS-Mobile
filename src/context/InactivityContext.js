import React, {
    createContext,
    useContext,
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    AppState
} from "react-native";

import {
    useSession
} from "./SessionContext";

import {
    DEFAULT_TIMEOUT,
    WARNING_SECONDS,
    getInactivityTimeout,
    saveInactivityTimeout,
    getLastActivity,
    saveLastActivity,
    getRemainingTime
} from "../services/inactivityService";

const InactivityContext = createContext(null);

export function InactivityProvider({
    children
}) {
    const {
        user,
        isAuthenticated,
        signOut
    } = useSession();

    const [timeout, setTimeoutValue] =
        useState(DEFAULT_TIMEOUT);

    const [ready, setReady] =
        useState(false);

    const [remainingTime, setRemainingTime] =
        useState(DEFAULT_TIMEOUT * 60000);

    const [warningVisible, setWarningVisible] =
        useState(false);

    const [storageError, setStorageError] =
        useState(null);

    const activityRef = useRef(null);

    const timeoutRef =
        useRef(DEFAULT_TIMEOUT);

    const warningRef = useRef(false);

    const readyRef = useRef(false);

    const logoutRef = useRef(false);

    const lastSavedRef = useRef(0);

    const storageQueue =
        useRef(Promise.resolve());

    const userId =
        user?.userId ??
        user?.user_id ??
        user?.id;

    // ======================================
    // PERSIST ACTIVITY
    // ======================================

    const persistActivity = useCallback(
        timestamp => {
            if (!user) {
                return Promise.resolve();
            }

            const task = storageQueue.current.then(
                () => saveLastActivity(
                    user,
                    timestamp
                )
            );

            storageQueue.current =
                task.catch(() => {});

            return task;
        },
        [user]
    );

    // ======================================
    // WARNING STATE
    // ======================================

    const updateWarning = useCallback(
        visible => {
            warningRef.current = visible;
            setWarningVisible(visible);
        },
        []
    );

    // ======================================
    // AUTOMATIC LOGOUT
    // ======================================

    const expireSession = useCallback(
        async () => {
            if (logoutRef.current) {
                return;
            }

            logoutRef.current = true;

            readyRef.current = false;

            updateWarning(false);

            try {
                await signOut("inactivity");

            } finally {
                logoutRef.current = false;
            }
        },
        [signOut, updateWarning]
    );

    // ======================================
    // CHECK INACTIVITY
    // ======================================

    const checkInactivity = useCallback(
        () => {
            if (
                !isAuthenticated ||
                !readyRef.current ||
                logoutRef.current
            ) {
                return;
            }

            const remaining = getRemainingTime(
                activityRef.current,
                timeoutRef.current
            );

            setRemainingTime(remaining);

            if (remaining <= 0) {
                expireSession();
                return;
            }

            updateWarning(
                remaining <= WARNING_SECONDS * 1000
            );
        },
        [
            isAuthenticated,
            expireSession,
            updateWarning
        ]
    );

    // ======================================
    // RECORD USER ACTIVITY
    // ======================================

    const recordActivity = useCallback(
        () => {
            if (
                !isAuthenticated ||
                !readyRef.current ||
                warningRef.current ||
                logoutRef.current
            ) {
                return;
            }

            const now = Date.now();

            const remaining = getRemainingTime(
                activityRef.current,
                timeoutRef.current
            );

            if (remaining <= 0) {
                expireSession();
                return;
            }

            activityRef.current = now;

            setRemainingTime(
                timeoutRef.current * 60000
            );

            // Avoid excessive SecureStore writes.

            if (
                now - lastSavedRef.current >= 5000
            ) {
                lastSavedRef.current = now;

                persistActivity(now).catch(() => {
                    setStorageError(
                        "sessionStorageError"
                    );
                });
            }
        },
        [
            isAuthenticated,
            expireSession,
            persistActivity
        ]
    );

    // ======================================
    // CONTINUE SESSION
    // ======================================

    const continueSession = useCallback(
        async () => {
            if (
                !isAuthenticated ||
                logoutRef.current
            ) {
                return;
            }

            const remaining = getRemainingTime(
                activityRef.current,
                timeoutRef.current
            );

            if (remaining <= 0) {
                await expireSession();
                return;
            }

            const now = Date.now();

            activityRef.current = now;
            lastSavedRef.current = now;

            updateWarning(false);

            setRemainingTime(
                timeoutRef.current * 60000
            );

            try {
                await persistActivity(now);
                setStorageError(null);

            } catch {
                setStorageError(
                    "sessionStorageError"
                );
            }
        },
        [
            isAuthenticated,
            expireSession,
            persistActivity,
            updateWarning
        ]
    );

    // ======================================
    // LOAD SAVED SETTINGS
    // ======================================

    useEffect(() => {
        let cancelled = false;

        readyRef.current = false;

        setReady(false);
        updateWarning(false);

        if (!isAuthenticated || !userId) {
            activityRef.current = null;
            return;
        }

        const initialise = async () => {
            try {
                const [savedTimeout, savedActivity] =
                    await Promise.all([
                        getInactivityTimeout(user),
                        getLastActivity(user)
                    ]);

                if (cancelled) {
                    return;
                }

                timeoutRef.current = savedTimeout;

                setTimeoutValue(savedTimeout);

                const timestamp =
                    savedActivity ?? Date.now();

                activityRef.current = timestamp;

                await persistActivity(timestamp);

                if (cancelled) {
                    return;
                }

                readyRef.current = true;

                setReady(true);
                setStorageError(null);

                checkInactivity();

            } catch {
                if (!cancelled) {
                    setStorageError(
                        "sessionStorageError"
                    );

                    // Fail closed if activity cannot
                    // be restored securely.

                    await expireSession();
                }
            }
        };

        initialise();

        return () => {
            cancelled = true;
            readyRef.current = false;
        };

    }, [
        userId,
        isAuthenticated,
        persistActivity,
        checkInactivity,
        expireSession,
        updateWarning
    ]);

    // ======================================
    // INACTIVITY TIMER
    // ======================================

    useEffect(() => {
        if (!ready || !isAuthenticated) {
            return;
        }

        const timer = setInterval(
            checkInactivity,
            1000
        );

        return () => clearInterval(timer);

    }, [
        ready,
        isAuthenticated,
        checkInactivity
    ]);

    // ======================================
    // BACKGROUND MONITORING
    // ======================================

    useEffect(() => {
        const subscription =
            AppState.addEventListener(
                "change",
                nextState => {
                    if (
                        !isAuthenticated ||
                        !readyRef.current
                    ) {
                        return;
                    }

                    if (nextState === "active") {
                        checkInactivity();

                    } else if (
                        activityRef.current
                    ) {
                        persistActivity(
                            activityRef.current
                        ).catch(() => {
                            setStorageError(
                                "sessionStorageError"
                            );
                        });
                    }
                }
            );

        return () => subscription.remove();

    }, [
        isAuthenticated,
        checkInactivity,
        persistActivity
    ]);

    // ======================================
    // CHANGE TIMEOUT
    // ======================================

    const updateTimeout = useCallback(
        async value => {
            if (!user || !readyRef.current) {
                throw new Error(
                    "Session is not ready."
                );
            }

            const saved =
                await saveInactivityTimeout(
                    user,
                    value
                );

            timeoutRef.current = saved;

            setTimeoutValue(saved);

            checkInactivity();

            return saved;
        },
        [user, checkInactivity]
    );

    return (
        <InactivityContext.Provider
            value={{
                ready,
                timeout,
                remainingTime,
                warningVisible,
                storageError,

                recordActivity,
                continueSession,
                updateTimeout,
                checkInactivity,
                expireSession
            }}
        >
            {children}
        </InactivityContext.Provider>
    );
}

export function useInactivity() {
    const context =
        useContext(InactivityContext);

    if (!context) {
        throw new Error(
            "useInactivity must be used inside InactivityProvider."
        );
    }

    return context;
}

export default InactivityContext;