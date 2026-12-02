
import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef
} from "react";

import {
    AppState
} from "react-native";

import {
    CONNECTION_STATUS,
    HEALTH_CHECK_INTERVAL,
    checkConnection,
    subscribeToNetworkChanges
} from "../services/networkService";

// ==========================================
// CREATE CONTEXT
// ==========================================

const NetworkContext = createContext(null);

const INITIAL_CONNECTION = {
    status: CONNECTION_STATUS.CHECKING,

    network: null,

    backendAvailable: null,

    responseTime: null,

    statusCode: null,

    reason: null,

    checkedAt: null
};

// ==========================================
// NETWORK PROVIDER
// ==========================================

export function NetworkProvider({
    children
}) {
    const [connection, setConnection] =
        useState(INITIAL_CONNECTION);

    const [checking, setChecking] =
        useState(true);

    const [
        lastSuccessfulConnection,
        setLastSuccessfulConnection
    ] = useState(null);

    const [
        connectionRestored,
        setConnectionRestored
    ] = useState(false);

    const mountedRef = useRef(false);

    const requestRef = useRef(null);

    const requestVersion = useRef(0);

    const previousStatus = useRef(
        CONNECTION_STATUS.CHECKING
    );

    const appStateRef = useRef(
        AppState.currentState
    );

    const restoreTimer = useRef(null);

    // ======================================
    // APPLY CONNECTION RESULT
    // ======================================

    const applyConnection = useCallback(
        result => {
            if (!mountedRef.current) {
                return;
            }

            const oldStatus =
                previousStatus.current;

            previousStatus.current =
                result.status;

            setConnection(result);

            if (
                result.status ===
                CONNECTION_STATUS.ONLINE
            ) {
                setLastSuccessfulConnection(
                    result.checkedAt
                );

                const wasDisconnected =
                    oldStatus ===
                        CONNECTION_STATUS.OFFLINE ||
                    oldStatus ===
                        CONNECTION_STATUS.SERVER_UNAVAILABLE;

                if (wasDisconnected) {
                    clearTimeout(
                        restoreTimer.current
                    );

                    setConnectionRestored(true);

                    restoreTimer.current =
                        setTimeout(() => {
                            if (mountedRef.current) {
                                setConnectionRestored(
                                    false
                                );
                            }
                        }, 4000);
                }

            } else {
                clearTimeout(
                    restoreTimer.current
                );

                setConnectionRestored(false);
            }
        },
        []
    );

    // ======================================
    // REFRESH CONNECTION
    // ======================================

    const refreshConnection = useCallback(
        async () => {
            if (!mountedRef.current) {
                return null;
            }

            if (requestRef.current) {
                return requestRef.current;
            }

            const version =
                ++requestVersion.current;

            setChecking(true);

            const request = (async () => {
                try {
                    const result =
                        await checkConnection();

                    if (
                        mountedRef.current &&
                        version ===
                            requestVersion.current
                    ) {
                        applyConnection(result);
                    }

                    return result;

                } catch {
                    const result = {
                        status:
                            CONNECTION_STATUS.SERVER_UNAVAILABLE,

                        network: null,

                        backendAvailable: false,

                        responseTime: null,

                        statusCode: null,

                        reason: "connectionFailed",

                        checkedAt:
                            new Date().toISOString()
                    };

                    if (
                        mountedRef.current &&
                        version ===
                            requestVersion.current
                    ) {
                        applyConnection(result);
                    }

                    return result;

                } finally {
                    if (
                        mountedRef.current &&
                        version ===
                            requestVersion.current
                    ) {
                        setChecking(false);
                    }
                }
            })();

            requestRef.current = request;

            try {
                return await request;

            } finally {
                if (
                    requestRef.current === request
                ) {
                    requestRef.current = null;
                }
            }
        },
        [applyConnection]
    );

    // ======================================
    // AUTOMATIC NETWORK MONITORING
    // ======================================

    useEffect(() => {
        mountedRef.current = true;

        refreshConnection();

        const unsubscribe =
            subscribeToNetworkChanges(
                network => {
                    if (!mountedRef.current) {
                        return;
                    }

                    // Immediate offline detection

                    if (
                        network.isConnected === false
                    ) {
                        requestVersion.current++;

                        requestRef.current = null;

                        applyConnection({
                            status:
                                CONNECTION_STATUS.OFFLINE,

                            network,

                            backendAvailable: false,

                            responseTime: null,

                            statusCode: null,

                            reason:
                                "noNetworkConnection",

                            checkedAt:
                                new Date().toISOString()
                        });

                        setChecking(false);

                        return;
                    }

                    // Recheck when network changes

                    if (
                        appStateRef.current ===
                        "active"
                    ) {
                        refreshConnection();
                    }
                }
            );

        // Check backend every 30 seconds

        const interval = setInterval(() => {
            if (
                appStateRef.current === "active"
            ) {
                refreshConnection();
            }
        }, HEALTH_CHECK_INTERVAL);

        // Recheck when application returns
        // from the background

        const appStateSubscription =
            AppState.addEventListener(
                "change",
                nextState => {
                    const previous =
                        appStateRef.current;

                    appStateRef.current =
                        nextState;

                    if (
                        previous !== "active" &&
                        nextState === "active"
                    ) {
                        refreshConnection();
                    }
                }
            );

        // Cleanup

        return () => {
            mountedRef.current = false;

            requestVersion.current++;

            requestRef.current = null;

            unsubscribe();

            clearInterval(interval);

            clearTimeout(
                restoreTimer.current
            );

            appStateSubscription.remove();
        };

    }, [
        refreshConnection,
        applyConnection
    ]);

    // ======================================
    // CONTEXT VALUES
    // ======================================

    const value = useMemo(
        () => ({
            ...connection,

            checking,

            isOnline:
                connection.status ===
                CONNECTION_STATUS.ONLINE,

            isOffline:
                connection.status ===
                CONNECTION_STATUS.OFFLINE,

            isServerUnavailable:
                connection.status ===
                CONNECTION_STATUS.SERVER_UNAVAILABLE,

            connectionRestored,

            lastSuccessfulConnection,

            refreshConnection
        }),
        [
            connection,
            checking,
            connectionRestored,
            lastSuccessfulConnection,
            refreshConnection
        ]
    );

    return (
        <NetworkContext.Provider value={value}>
            {children}
        </NetworkContext.Provider>
    );
}

// ==========================================
// CUSTOM NETWORK HOOK
// ==========================================

export function useNetwork() {
    const context =
        useContext(NetworkContext);

    if (!context) {
        throw new Error(
            "useNetwork must be used inside NetworkProvider."
        );
    }

    return context;
}

export default NetworkContext;
