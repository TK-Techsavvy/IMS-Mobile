import {
    useState,
    useEffect,
    useRef,
    useCallback
} from "react";

import { AppState } from "react-native";

import {
    LIFECYCLE_STATUS,
    recoverApplication,
    invalidateLifecycleRecovery
} from "../services/lifecycleService";

import {
    getSessionVersion,
    isSessionClosing
} from "../services/sessionService";

export default function useApplicationLifecycle({
    enabled = true,
    validateSession,
    validateInactivity,
    refreshConnection,
    onBackground,
    onRecovered
} = {}) {
    // ======================================
    // STATE
    // ======================================

    const [applicationState, setApplicationState] =
        useState(AppState.currentState);

    const [status, setStatus] = useState(
        LIFECYCLE_STATUS.IDLE
    );

    const [recovering, setRecovering] =
        useState(false);

    const [lastRecoveredAt, setLastRecoveredAt] =
        useState(null);

    const [error, setError] =
        useState(null);

    // ======================================
    // REFERENCES
    // ======================================

    const mounted = useRef(false);

    const running = useRef(false);

    const pending = useRef(false);

    const requestVersion = useRef(0);

    const currentState = useRef(
        AppState.currentState
    );

    const recoveryRef = useRef(null);

    const callbacks = useRef({
        enabled,
        validateSession,
        validateInactivity,
        refreshConnection,
        onBackground,
        onRecovered
    });

    // ======================================
    // UPDATE CALLBACKS
    // ======================================

    useEffect(() => {
        callbacks.current = {
            enabled,
            validateSession,
            validateInactivity,
            refreshConnection,
            onBackground,
            onRecovered
        };

    }, [
        enabled,
        validateSession,
        validateInactivity,
        refreshConnection,
        onBackground,
        onRecovered
    ]);

    // ======================================
    // FOREGROUND RECOVERY
    // ======================================

    const recover = useCallback(
        async (force = false) => {
            if (
                !mounted.current ||
                !callbacks.current.enabled ||
                currentState.current !== "active" ||
                isSessionClosing()
            ) {
                return false;
            }

            if (running.current) {
                pending.current = true;

                return false;
            }

            running.current = true;

            pending.current = false;

            const version =
                getSessionVersion();

            const request =
                ++requestVersion.current;

            const isCurrent = () => (
                mounted.current &&
                callbacks.current.enabled &&
                currentState.current === "active" &&
                !isSessionClosing() &&
                version === getSessionVersion() &&
                request === requestVersion.current
            );

            setRecovering(true);

            setStatus(
                LIFECYCLE_STATUS.RECOVERING
            );

            setError(null);

            try {
                const result =
                    await recoverApplication({
                        validateSession:
                            callbacks.current
                                .validateSession,

                        validateInactivity:
                            callbacks.current
                                .validateInactivity,

                        refreshConnection:
                            callbacks.current
                                .refreshConnection,

                        force
                    });

                if (
                    !isCurrent() ||
                    result.cancelled
                ) {
                    return false;
                }

                if (!result.success) {
                    setStatus(
                        LIFECYCLE_STATUS.FAILED
                    );

                    setError(
                        result.error ||
                        "lifecycleRecoveryFailed"
                    );

                    return false;
                }

                setLastRecoveredAt(
                    result.checkedAt
                );

                setStatus(
                    LIFECYCLE_STATUS.ACTIVE
                );

                if (
                    typeof callbacks.current
                        .onRecovered === "function"
                ) {
                    await callbacks.current
                        .onRecovered(result);
                }

                return isCurrent();

            } catch {
                if (isCurrent()) {
                    setStatus(
                        LIFECYCLE_STATUS.FAILED
                    );

                    setError(
                        "lifecycleRecoveryFailed"
                    );
                }

                return false;

            } finally {
                running.current = false;

                if (mounted.current) {
                    setRecovering(false);
                }

                if (
                    pending.current &&
                    mounted.current &&
                    callbacks.current.enabled &&
                    currentState.current === "active"
                ) {
                    pending.current = false;

                    recoveryRef.current?.(true);
                }
            }
        },
        []
    );

    useEffect(() => {
        recoveryRef.current = recover;
    }, [recover]);

    // ======================================
    // APPLICATION STATE LISTENER
    // ======================================

    useEffect(() => {
        mounted.current = true;

        const subscription =
            AppState.addEventListener(
                "change",
                nextState => {
                    const previousState =
                        currentState.current;

                    currentState.current =
                        nextState;

                    setApplicationState(
                        nextState
                    );

                    if (
                        nextState !== "active"
                    ) {
                        requestVersion.current += 1;

                        pending.current = false;

                        invalidateLifecycleRecovery();

                        setRecovering(false);

                        setStatus(
                            LIFECYCLE_STATUS.BACKGROUND
                        );

                        callbacks.current
                            .onBackground?.();

                        return;
                    }

                    if (
                        previousState !== "active" &&
                        callbacks.current.enabled
                    ) {
                        recover(true);
                    }
                }
            );

        return () => {
            mounted.current = false;

            pending.current = false;

            requestVersion.current += 1;

            invalidateLifecycleRecovery();

            subscription.remove();
        };

    }, [recover]);

    // ======================================
    // PUBLIC INFORMATION
    // ======================================

    return {
        applicationState,

        status,

        recovering,

        lastRecoveredAt,

        error,

        isActive:
            applicationState === "active",

        isBackground:
            applicationState !== "active",

        recover
    };
}