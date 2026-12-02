import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef,
    useMemo
} from "react";

import { AppState } from "react-native";

import { useNetwork } from "./NetworkContext";

import { useSession } from "./SessionContext";

import { useInactivity } from "./InactivityContext";

import { useNotifications } from "./NotificationContext";

import useApplicationLifecycle from
    "../hooks/useApplicationLifecycle";

import {
    getSessionUserId,
    getSessionVersion,
    isSessionClosing
} from "../services/sessionService";

import {
    SYNC_STATUS,
    MAX_SYNC_RETRIES,
    synchroniseInventory,
    isRetryableSyncError,
    isCancelledSyncError,
    getSyncRetryDelay,
    isSyncResultCurrent
} from "../services/syncService";

import {
    DEFAULT_SYNC_PREFERENCES,
    getSyncPreferences,
    saveAutomaticSync,
    saveSuccessfulSync,
    clearSyncHistory,
    resetSyncPreferences
} from "../services/syncPreferencesService";

import {
    getInventoryOperationStatus
} from "../services/inventoryOperationService";

import {
    refreshInventoryNotifications
} from "../services/notificationRefreshService";

import {
    INVENTORY_EVENTS,
    subscribeToInventoryEvents
} from "../services/inventoryEvents";

// ==========================================
// CREATE CONTEXT
// ==========================================

const SyncContext = createContext(null);

// ==========================================
// SYNC PROVIDER
// ==========================================

export function SyncProvider({ user, children }) {

    // ======================================
    // CONNECTED CONTEXTS
    // ======================================

    const {
        isOnline,
        refreshConnection
    } = useNetwork();

    const {
        checkSession
    } = useSession();

    const {
        checkInactivity
    } = useInactivity();

    const {
        refreshNotifications
    } = useNotifications();

    const userId = Number(
        getSessionUserId(user)
    );

    const validAccount =
        Number.isSafeInteger(userId) &&
        userId > 0;

    // ======================================
    // SYNCHRONISATION STATE
    // ======================================

    const [ready, setReady] =
        useState(false);

    const [status, setStatus] =
        useState(SYNC_STATUS.IDLE);

    const [automatic, setAutomatic] =
        useState(false);

    const [lastSynced, setLastSynced] =
        useState(null);

    const [recordCount, setRecordCount] =
        useState(null);

    const [error, setError] =
        useState(null);

    const [storageError, setStorageError] =
        useState(null);

    const [
        savingPreferences,
        setSavingPreferences
    ] = useState(false);

    const [syncVersion, setSyncVersion] =
        useState(0);

    // ======================================
    // RETRY STATE
    // ======================================

    const [retryAttempt, setRetryAttempt] =
        useState(0);

    const [nextRetryAt, setNextRetryAt] =
        useState(null);

    // ======================================
    // DIAGNOSTIC STATE
    // ======================================

    const [lastAttemptAt, setLastAttemptAt] =
        useState(null);

    const [lastDuration, setLastDuration] =
        useState(null);

    // ======================================
    // REFERENCES
    // ======================================

    const mounted = useRef(false);

    const running = useRef(false);

    const preferenceRunning = useRef(false);

    const automaticRef = useRef(false);

    const onlineRef = useRef(isOnline);

    const readyRef = useRef(false);

    const retryTimer = useRef(null);

    const retryCountRef = useRef(0);

    const retryGeneration = useRef(0);

    const previousOnline = useRef(false);

    const appState = useRef(
        AppState.currentState
    );

    const syncFunction = useRef(null);

    const notificationRefreshRef =
        useRef(refreshNotifications);

    const preferenceRequestVersion =
        useRef(0);

    // ======================================
    // LIFECYCLE REFERENCES
    // ======================================

    const lifecycleRecovering =
        useRef(false);

    const pendingForegroundSync =
        useRef(false);

    const foregroundValidated =
        useRef(
            AppState.currentState === "active"
        );

    // ======================================
    // SESSION VALIDATION
    // ======================================

    const isCurrentSession = useCallback(
        version => (
            mounted.current &&
            validAccount &&
            !isSessionClosing() &&
            version === getSessionVersion()
        ),
        [validAccount]
    );

    // ======================================
    // CANCEL SCHEDULED RETRY
    // ======================================

    const cancelRetry = useCallback(
        (resetAttempts = false) => {
            retryGeneration.current += 1;

            if (retryTimer.current !== null) {
                clearTimeout(
                    retryTimer.current
                );

                retryTimer.current = null;
            }

            if (resetAttempts) {
                retryCountRef.current = 0;
            }

            if (mounted.current) {
                setNextRetryAt(null);

                if (resetAttempts) {
                    setRetryAttempt(0);
                }
            }
        },
        []
    );

    // ======================================
    // PROVIDER LIFECYCLE
    // ======================================

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;

            readyRef.current = false;

            pendingForegroundSync.current = false;

            foregroundValidated.current = false;

            preferenceRequestVersion.current += 1;

            cancelRetry(true);
        };

    }, [cancelRetry]);

    // ======================================
    // UPDATE NOTIFICATION CALLBACK
    // ======================================

    useEffect(() => {
        notificationRefreshRef.current =
            refreshNotifications;

    }, [refreshNotifications]);

    // ======================================
    // INVENTORY REMOVAL EVENTS
    // ======================================

    useEffect(() => {
        if (!validAccount) {
            return;
        }

        const unsubscribe =
            subscribeToInventoryEvents(
                event => {
                    if (
                        event.userId !== userId
                    ) {
                        return;
                    }

                    if (
                        event.type ===
                        INVENTORY_EVENTS.CACHE_REMOVED
                    ) {
                        cancelRetry(true);

                        pendingForegroundSync.current =
                            false;

                        if (
                            mounted.current &&
                            !running.current
                        ) {
                            setStatus(
                                onlineRef.current
                                    ? SYNC_STATUS.IDLE
                                    : SYNC_STATUS.OFFLINE
                            );

                            setError(null);
                        }
                    }
                }
            );

        return unsubscribe;

    }, [
        userId,
        validAccount,
        cancelRetry
    ]);

    // ======================================
    // RESTORE SAVED PREFERENCES
    // ======================================

    const restorePreferences = useCallback(
        async () => {
            if (
                !validAccount ||
                !mounted.current ||
                running.current ||
                preferenceRunning.current ||
                isSessionClosing()
            ) {
                return false;
            }

            preferenceRunning.current = true;

            const version =
                getSessionVersion();

            const requestVersion =
                ++preferenceRequestVersion.current;

            const isCurrent = () => (
                isCurrentSession(version) &&
                requestVersion ===
                    preferenceRequestVersion.current
            );

            readyRef.current = false;

            setReady(false);

            setStorageError(null);

            cancelRetry(true);

            try {
                const preferences =
                    await getSyncPreferences(
                        userId
                    );

                if (!isCurrent()) {
                    return false;
                }

                const enabled =
                    preferences.automatic === true;

                automaticRef.current = enabled;

                setAutomatic(enabled);

                setLastSynced(
                    preferences.lastSynced || null
                );

                setRecordCount(
                    preferences.recordCount ?? null
                );

                setStatus(
                    onlineRef.current
                        ? SYNC_STATUS.IDLE
                        : SYNC_STATUS.OFFLINE
                );

                setError(null);

                return true;

            } catch {
                if (!isCurrent()) {
                    return false;
                }

                automaticRef.current = false;

                setAutomatic(false);

                setLastSynced(null);

                setRecordCount(null);

                setStorageError(
                    "syncPreferencesLoadFailed"
                );

                return false;

            } finally {
                preferenceRunning.current = false;

                if (isCurrent()) {
                    previousOnline.current = false;

                    readyRef.current = true;

                    setReady(true);
                }
            }
        },
        [
            userId,
            validAccount,
            isCurrentSession,
            cancelRetry
        ]
    );

    // ======================================
    // INITIALISE PREFERENCES
    // ======================================

    useEffect(() => {
        if (validAccount) {
            restorePreferences();

        } else {
            readyRef.current = false;

            setReady(false);
        }

    }, [
        validAccount,
        restorePreferences
    ]);

    // ======================================
    // SCHEDULE AUTOMATIC RETRY
    // ======================================

    const scheduleRetry = useCallback(
        (
            requestError,
            sessionVersion,
            generation
        ) => {
            if (
                !isCurrentSession(sessionVersion) ||
                !automaticRef.current ||
                !onlineRef.current ||
                !readyRef.current ||
                lifecycleRecovering.current ||
                !foregroundValidated.current ||
                AppState.currentState !== "active" ||
                !isRetryableSyncError(requestError) ||
                isCancelledSyncError(requestError) ||
                retryCountRef.current >= MAX_SYNC_RETRIES
            ) {
                return false;
            }

            const operation =
                getInventoryOperationStatus(
                    userId
                );

            if (
                operation.removing ||
                operation.generation !== generation
            ) {
                return false;
            }

            cancelRetry(false);

            const attempt =
                retryCountRef.current;

            const delay =
                getSyncRetryDelay(attempt);

            retryCountRef.current =
                attempt + 1;

            const scheduledGeneration =
                retryGeneration.current;

            setRetryAttempt(
                retryCountRef.current
            );

            setNextRetryAt(
                new Date(
                    Date.now() + delay
                ).toISOString()
            );

            retryTimer.current = setTimeout(
                () => {
                    retryTimer.current = null;

                    if (mounted.current) {
                        setNextRetryAt(null);
                    }

                    if (
                        scheduledGeneration !==
                            retryGeneration.current ||
                        !isCurrentSession(sessionVersion) ||
                        !automaticRef.current ||
                        !onlineRef.current ||
                        !readyRef.current ||
                        lifecycleRecovering.current ||
                        !foregroundValidated.current ||
                        AppState.currentState !== "active"
                    ) {
                        return;
                    }

                    const currentOperation =
                        getInventoryOperationStatus(
                            userId
                        );

                    if (
                        currentOperation.removing ||
                        currentOperation.generation !==
                            generation
                    ) {
                        cancelRetry(true);

                        return;
                    }

                    syncFunction.current?.(
                        "retry"
                    );
                },
                delay
            );

            return true;
        },
        [
            userId,
            isCurrentSession,
            cancelRetry
        ]
    );

    // ======================================
    // SYNCHRONISE INVENTORY
    // ======================================

    const synchronise = useCallback(
        async (trigger = "manual") => {
            if (
                !mounted.current ||
                !validAccount ||
                !readyRef.current ||
                isSessionClosing()
            ) {
                return false;
            }

            // ==============================
            // VALIDATE APPLICATION STATE
            // ==============================

            if (
                AppState.currentState !== "active"
            ) {
                return false;
            }

            if (
                trigger !== "manual" &&
                !automaticRef.current
            ) {
                return false;
            }

            // ==============================
            // DEFER FOREGROUND OPERATIONS
            // ==============================

            if (
                lifecycleRecovering.current ||
                !foregroundValidated.current
            ) {
                if (trigger !== "manual") {
                    pendingForegroundSync.current =
                        true;
                }

                return false;
            }

            if (
                running.current ||
                preferenceRunning.current
            ) {
                if (
                    trigger === "foreground" ||
                    trigger === "reconnection"
                ) {
                    pendingForegroundSync.current =
                        true;
                }

                return false;
            }

            // ==============================
            // VALIDATE CONNECTION
            // ==============================

            if (!onlineRef.current) {
                setStatus(
                    SYNC_STATUS.OFFLINE
                );

                return false;
            }

            // ==============================
            // VALIDATE INVENTORY OPERATION
            // ==============================

            const operation =
                getInventoryOperationStatus(
                    userId
                );

            if (operation.removing) {
                setError(
                    "inventoryRemovalInProgress"
                );

                return false;
            }

            const version =
                getSessionVersion();

            const generation =
                operation.generation;

            const startedAt =
                Date.now();

            const isOperationCurrent = () => {
                if (!isCurrentSession(version)) {
                    return false;
                }

                const currentOperation =
                    getInventoryOperationStatus(
                        userId
                    );

                return (
                    !currentOperation.removing &&
                    currentOperation.generation ===
                        generation
                );
            };

            // ==============================
            // START SYNCHRONISATION
            // ==============================

            running.current = true;

            pendingForegroundSync.current = false;

            cancelRetry(
                trigger !== "retry"
            );

            setStatus(
                SYNC_STATUS.SYNCING
            );

            setError(null);

            setLastAttemptAt(
                new Date(startedAt).toISOString()
            );

            try {
                // ==========================
                // DOWNLOAD LIVE INVENTORY
                // ==========================

                const result =
                    await synchroniseInventory(
                        user
                    );

                if (
                    !isOperationCurrent() ||
                    !isSyncResultCurrent(result)
                ) {
                    return false;
                }

                // ==========================
                // UPDATE SCREEN VERSION
                // ==========================

                setSyncVersion(
                    previous => previous + 1
                );

                let notificationWarning = null;

                let historyWarning = null;

                // ==========================
                // SAVE SUCCESSFUL HISTORY
                // ==========================

                if (result.cacheSaved) {
                    const completedAt =
                        result.cachedAt ||
                        result.completedAt ||
                        new Date().toISOString();

                    const count =
                        Number(result.count);

                    if (
                        !Number.isSafeInteger(count) ||
                        count < 0
                    ) {
                        const invalidResult =
                            new Error(
                                "invalidInventoryResponse"
                            );

                        invalidResult.code =
                            "INVALID_INVENTORY_RESPONSE";

                        throw invalidResult;
                    }

                    try {
                        await saveSuccessfulSync(
                            userId,
                            completedAt,
                            count
                        );

                        if (
                            !isOperationCurrent() ||
                            !isSyncResultCurrent(result)
                        ) {
                            return false;
                        }

                        setLastSynced(
                            completedAt
                        );

                        setRecordCount(count);

                        setStorageError(null);

                    } catch {
                        if (!isOperationCurrent()) {
                            return false;
                        }

                        historyWarning =
                            "syncPreferencesSaveFailed";

                        setStorageError(
                            historyWarning
                        );
                    }
                }

                // ==========================
                // REFRESH NOTIFICATIONS
                // ==========================

                if (
                    AppState.currentState === "active" &&
                    onlineRef.current &&
                    !lifecycleRecovering.current &&
                    foregroundValidated.current
                ) {
                    try {
                        const notificationResult =
                            await refreshInventoryNotifications(
                                user,
                                notificationRefreshRef.current
                            );

                        if (
                            notificationResult.cancelled
                        ) {
                            return false;
                        }

                        if (
                            !notificationResult.success ||
                            !notificationResult.confirmed
                        ) {
                            notificationWarning =
                                "syncNotificationFailed";
                        }

                    } catch {
                        notificationWarning =
                            "syncNotificationFailed";
                    }

                } else {
                    notificationWarning =
                        "syncNotificationFailed";
                }

                // ==========================
                // FINAL VALIDATION
                // ==========================

                if (
                    !isOperationCurrent() ||
                    !isSyncResultCurrent(result)
                ) {
                    return false;
                }

                cancelRetry(true);

                // ==========================
                // PARTIAL SUCCESS
                // ==========================

                if (
                    !result.cacheSaved ||
                    result.cacheWarning ||
                    historyWarning ||
                    notificationWarning
                ) {
                    setStatus(
                        SYNC_STATUS.PARTIAL
                    );

                    setError(
                        result.cacheWarning ||
                        historyWarning ||
                        notificationWarning ||
                        "inventoryCacheSaveFailed"
                    );

                    return false;
                }

                // ==========================
                // COMPLETE SUCCESS
                // ==========================

                setStatus(
                    SYNC_STATUS.SUCCESS
                );

                setError(null);

                return true;

            } catch (syncError) {
                if (!isCurrentSession(version)) {
                    return false;
                }

                // ==========================
                // CANCELLED OPERATION
                // ==========================

                if (
                    !isOperationCurrent() ||
                    isCancelledSyncError(syncError)
                ) {
                    cancelRetry(true);

                    setStatus(
                        onlineRef.current
                            ? SYNC_STATUS.IDLE
                            : SYNC_STATUS.OFFLINE
                    );

                    setError(null);

                    return false;
                }

                // ==========================
                // CONNECTION FAILURE
                // ==========================

                setStatus(
                    onlineRef.current
                        ? SYNC_STATUS.FAILED
                        : SYNC_STATUS.OFFLINE
                );

                setError(
                    syncError?.message ||
                    "syncFailed"
                );

                // ==========================
                // SCHEDULE RETRY
                // ==========================

                scheduleRetry(
                    syncError,
                    version,
                    generation
                );

                return false;

            } finally {
                running.current = false;

                if (isCurrentSession(version)) {
                    setLastDuration(
                        Date.now() - startedAt
                    );

                    setStatus(previous => {
                        if (
                            previous !==
                            SYNC_STATUS.SYNCING
                        ) {
                            return previous;
                        }

                        return onlineRef.current
                            ? SYNC_STATUS.IDLE
                            : SYNC_STATUS.OFFLINE;
                    });
                }
            }
        },
        [
            user,
            userId,
            validAccount,
            isCurrentSession,
            cancelRetry,
            scheduleRetry
        ]
    );

    // ======================================
    // STORE CURRENT SYNC FUNCTION
    // ======================================

    useEffect(() => {
        syncFunction.current =
            synchronise;

    }, [synchronise]);

    // ======================================
    // APPLICATION BACKGROUND HANDLER
    // ======================================

    const handleBackground = useCallback(
        () => {
            appState.current =
                AppState.currentState;

            lifecycleRecovering.current =
                false;

            foregroundValidated.current =
                false;

            pendingForegroundSync.current =
                false;

            cancelRetry(true);
        },
        [cancelRetry]
    );

    // ======================================
    // FOREGROUND SESSION VALIDATION
    // ======================================

    const validateForegroundSession =
        useCallback(async () => {
            lifecycleRecovering.current =
                true;

            foregroundValidated.current =
                false;

            appState.current =
                AppState.currentState;

            if (
                !mounted.current ||
                isSessionClosing() ||
                typeof checkSession !== "function"
            ) {
                return false;
            }

            const result =
                await checkSession();

            if (
                isSessionClosing() ||
                AppState.currentState !== "active"
            ) {
                return false;
            }

            return result;

        }, [checkSession]);

    // ======================================
    // FOREGROUND INACTIVITY VALIDATION
    // ======================================

    const validateForegroundInactivity =
        useCallback(async () => {
            if (
                isSessionClosing() ||
                typeof checkInactivity !== "function"
            ) {
                return false;
            }

            const result =
                await checkInactivity();

            if (
                isSessionClosing() ||
                AppState.currentState !== "active"
            ) {
                return false;
            }

            return result;

        }, [checkInactivity]);

    // ======================================
    // APPLICATION RECOVERY HANDLER
    // ======================================

    const handleRecovered = useCallback(
        async result => {
            appState.current =
                AppState.currentState;

            if (
                !mounted.current ||
                !result.success ||
                isSessionClosing() ||
                appState.current !== "active"
            ) {
                return;
            }

            lifecycleRecovering.current =
                false;

            foregroundValidated.current =
                true;

            if (result.connection?.status) {
                onlineRef.current =
                    result.connection.status ===
                        "online";
            }

            if (!automaticRef.current) {
                pendingForegroundSync.current =
                    false;

                return;
            }

            if (!onlineRef.current) {
                pendingForegroundSync.current =
                    false;

                return;
            }

            if (
                !readyRef.current ||
                running.current ||
                preferenceRunning.current
            ) {
                pendingForegroundSync.current =
                    true;

                return;
            }

            pendingForegroundSync.current =
                false;

            syncFunction.current?.(
                "foreground"
            );
        },
        []
    );

    // ======================================
    // APPLICATION LIFECYCLE HOOK
    // ======================================

    const lifecycle =
        useApplicationLifecycle({
            enabled: validAccount,

            validateSession:
                validateForegroundSession,

            validateInactivity:
                validateForegroundInactivity,

            refreshConnection,

            onBackground:
                handleBackground,

            onRecovered:
                handleRecovered
        });

    // ======================================
    // UPDATE LIFECYCLE REFERENCES
    // ======================================

    useEffect(() => {
        appState.current =
            lifecycle.applicationState;

        lifecycleRecovering.current =
            lifecycle.recovering;

        if (
            lifecycle.applicationState !== "active"
        ) {
            foregroundValidated.current =
                false;
        }

    }, [
        lifecycle.applicationState,
        lifecycle.recovering
    ]);

    // ======================================
    // NETWORK RECOVERY
    // ======================================

    useEffect(() => {
        onlineRef.current = isOnline;

        if (!ready) {
            return;
        }

        // ==============================
        // CONNECTION LOST
        // ==============================

        if (!isOnline) {
            previousOnline.current =
                false;

            cancelRetry(true);

            if (!running.current) {
                setStatus(
                    SYNC_STATUS.OFFLINE
                );
            }

            return;
        }

        // ==============================
        // CONNECTION RESTORED
        // ==============================

        const connectionRestored =
            !previousOnline.current;

        previousOnline.current = true;

        setStatus(previous => (
            previous === SYNC_STATUS.OFFLINE
                ? SYNC_STATUS.IDLE
                : previous
        ));

        if (
            !connectionRestored ||
            !automaticRef.current ||
            AppState.currentState !== "active"
        ) {
            return;
        }

        // ==============================
        // WAIT FOR LIFECYCLE RECOVERY
        // ==============================

        if (
            lifecycleRecovering.current ||
            !foregroundValidated.current
        ) {
            pendingForegroundSync.current =
                true;

            return;
        }

        // ==============================
        // WAIT FOR ACTIVE OPERATIONS
        // ==============================

        if (
            running.current ||
            preferenceRunning.current
        ) {
            pendingForegroundSync.current =
                true;

            return;
        }

        // ==============================
        // AUTOMATIC RECONNECTION SYNC
        // ==============================

        syncFunction.current?.(
            "reconnection"
        );

    }, [
        isOnline,
        ready,
        cancelRetry
    ]);

    // ======================================
    // PROCESS PENDING FOREGROUND SYNC
    // ======================================

    useEffect(() => {
        if (
            !pendingForegroundSync.current ||
            !ready ||
            !automatic ||
            !isOnline ||
            savingPreferences ||
            status === SYNC_STATUS.SYNCING ||
            running.current ||
            preferenceRunning.current ||
            lifecycleRecovering.current ||
            !foregroundValidated.current ||
            AppState.currentState !== "active" ||
            isSessionClosing()
        ) {
            return;
        }

        pendingForegroundSync.current =
            false;

        syncFunction.current?.(
            "foreground"
        );

    }, [
        ready,
        automatic,
        isOnline,
        savingPreferences,
        status,
        lifecycle.recovering,
        lifecycle.status
    ]);

    // ======================================
    // MANUAL SYNCHRONISATION
    // ======================================

    const syncNow = useCallback(
        async () => {
            if (
                running.current ||
                preferenceRunning.current ||
                !readyRef.current ||
                lifecycleRecovering.current ||
                !foregroundValidated.current ||
                AppState.currentState !== "active"
            ) {
                return false;
            }

            cancelRetry(true);

            return synchronise(
                "manual"
            );
        },
        [
            synchronise,
            cancelRetry
        ]
    );

    // ======================================
    // UPDATE AUTOMATIC SYNCHRONISATION
    // ======================================

    const updateAutomatic = useCallback(
        async enabled => {
            if (
                !validAccount ||
                !readyRef.current ||
                preferenceRunning.current ||
                isSessionClosing()
            ) {
                return false;
            }

            const nextValue =
                enabled === true;

            const previousValue =
                automaticRef.current;

            if (
                nextValue === previousValue
            ) {
                return true;
            }

            const version =
                getSessionVersion();

            preferenceRunning.current = true;

            setSavingPreferences(true);

            setStorageError(null);

            automaticRef.current =
                nextValue;

            setAutomatic(nextValue);

            if (!nextValue) {
                cancelRetry(true);

                pendingForegroundSync.current =
                    false;
            }

            let saved = false;

            try {
                await saveAutomaticSync(
                    userId,
                    nextValue
                );

                if (!isCurrentSession(version)) {
                    return false;
                }

                saved = true;

            } catch {
                if (isCurrentSession(version)) {
                    automaticRef.current =
                        previousValue;

                    setAutomatic(
                        previousValue
                    );

                    setStorageError(
                        "syncPreferencesSaveFailed"
                    );
                }

            } finally {
                preferenceRunning.current =
                    false;

                if (isCurrentSession(version)) {
                    setSavingPreferences(false);
                }
            }

            if (
                saved &&
                nextValue &&
                isCurrentSession(version) &&
                onlineRef.current &&
                AppState.currentState === "active"
            ) {
                if (
                    running.current ||
                    lifecycleRecovering.current ||
                    !foregroundValidated.current
                ) {
                    pendingForegroundSync.current =
                        true;

                } else {
                    syncFunction.current?.(
                        "automatic-enabled"
                    );
                }
            }

            return saved;
        },
        [
            userId,
            validAccount,
            isCurrentSession,
            cancelRetry
        ]
    );

    // ======================================
    // CLEAR SYNCHRONISATION HISTORY
    // ======================================

    const clearHistory = useCallback(
        async () => {
            if (
                !validAccount ||
                !readyRef.current ||
                running.current ||
                preferenceRunning.current ||
                isSessionClosing()
            ) {
                return false;
            }

            const version =
                getSessionVersion();

            preferenceRunning.current =
                true;

            setSavingPreferences(true);

            setStorageError(null);

            cancelRetry(true);

            pendingForegroundSync.current =
                false;

            try {
                await clearSyncHistory(
                    userId
                );

                if (!isCurrentSession(version)) {
                    return false;
                }

                setLastSynced(null);

                setRecordCount(null);

                setLastAttemptAt(null);

                setLastDuration(null);

                setStatus(
                    onlineRef.current
                        ? SYNC_STATUS.IDLE
                        : SYNC_STATUS.OFFLINE
                );

                setError(null);

                return true;

            } catch {
                if (isCurrentSession(version)) {
                    setStorageError(
                        "syncPreferencesSaveFailed"
                    );
                }

                return false;

            } finally {
                preferenceRunning.current =
                    false;

                if (isCurrentSession(version)) {
                    setSavingPreferences(false);
                }
            }
        },
        [
            userId,
            validAccount,
            isCurrentSession,
            cancelRetry
        ]
    );

    // ======================================
    // RESET SYNCHRONISATION PREFERENCES
    // ======================================

    const resetPreferences = useCallback(
        async () => {
            if (
                !validAccount ||
                !readyRef.current ||
                running.current ||
                preferenceRunning.current ||
                isSessionClosing()
            ) {
                return false;
            }

            const version =
                getSessionVersion();

            preferenceRunning.current =
                true;

            setSavingPreferences(true);

            setStorageError(null);

            cancelRetry(true);

            pendingForegroundSync.current =
                false;

            try {
                await resetSyncPreferences(
                    userId
                );

                if (!isCurrentSession(version)) {
                    return false;
                }

                const defaultAutomatic =
                    DEFAULT_SYNC_PREFERENCES
                        .automatic === true;

                automaticRef.current =
                    defaultAutomatic;

                setAutomatic(
                    defaultAutomatic
                );

                setLastSynced(null);

                setRecordCount(null);

                setLastAttemptAt(null);

                setLastDuration(null);

                setError(null);

                setStatus(
                    onlineRef.current
                        ? SYNC_STATUS.IDLE
                        : SYNC_STATUS.OFFLINE
                );

                return true;

            } catch {
                if (isCurrentSession(version)) {
                    setStorageError(
                        "syncPreferencesSaveFailed"
                    );
                }

                return false;

            } finally {
                preferenceRunning.current =
                    false;

                if (isCurrentSession(version)) {
                    setSavingPreferences(false);
                }
            }
        },
        [
            userId,
            validAccount,
            isCurrentSession,
            cancelRetry
        ]
    );

    // ======================================
    // RETRY PREFERENCE LOADING
    // ======================================

    const retryLoadPreferences = useCallback(
        async () => {
            const restored =
                await restorePreferences();

            return restored;
        },
        [restorePreferences]
    );

    // ======================================
    // CANCEL AUTOMATIC RETRIES
    // ======================================

    const cancelScheduledRetry = useCallback(
        () => {
            cancelRetry(true);

            return true;
        },
        [cancelRetry]
    );

    // ======================================
    // MANUAL APPLICATION RECOVERY
    // ======================================

    const recoverApplicationServices =
        useCallback(
            async () => {
                if (
                    !mounted.current ||
                    isSessionClosing() ||
                    AppState.currentState !== "active"
                ) {
                    return false;
                }

                return lifecycle.recover(true);
            },
            [lifecycle.recover]
        );

    // ======================================
    // DERIVED STATE
    // ======================================

    const syncing =
        status === SYNC_STATUS.SYNCING;

    const retryScheduled =
        nextRetryAt !== null;

    const hasHistory =
        lastSynced !== null;

    const canSync = (
        ready &&
        validAccount &&
        isOnline &&
        !syncing &&
        !savingPreferences &&
        !lifecycle.recovering &&
        foregroundValidated.current &&
        lifecycle.isActive
    );

    // ======================================
    // CONTEXT VALUE
    // ======================================

    const value = useMemo(
        () => ({
            // INITIALISATION

            ready,

            // SYNCHRONISATION STATUS

            status,

            syncing,

            canSync,

            syncVersion,

            // AUTOMATIC SYNCHRONISATION

            automatic,

            defaultAutomatic:
                DEFAULT_SYNC_PREFERENCES
                    .automatic,

            // SYNCHRONISATION HISTORY

            lastSynced,

            recordCount,

            hasHistory,

            lastAttemptAt,

            lastDuration,

            // ERROR INFORMATION

            error,

            storageError,

            // PREFERENCE STATUS

            savingPreferences,

            // RETRY INFORMATION

            retryAttempt,

            maxRetries:
                MAX_SYNC_RETRIES,

            nextRetryAt,

            retryScheduled,

            // APPLICATION LIFECYCLE

            applicationState:
                lifecycle.applicationState,

            lifecycleStatus:
                lifecycle.status,

            lifecycleRecovering:
                lifecycle.recovering,

            lifecycleError:
                lifecycle.error,

            lastRecoveredAt:
                lifecycle.lastRecoveredAt,

            isApplicationActive:
                lifecycle.isActive,

            // PUBLIC SYNCHRONISATION ACTIONS

            syncNow,

            updateAutomatic,

            clearHistory,

            resetPreferences,

            retryLoadPreferences,

            cancelScheduledRetry,

            // PUBLIC LIFECYCLE ACTIONS

            recoverApplicationServices

        }),
        [
            ready,
            status,
            syncing,
            canSync,
            syncVersion,
            automatic,
            lastSynced,
            recordCount,
            hasHistory,
            lastAttemptAt,
            lastDuration,
            error,
            storageError,
            savingPreferences,
            retryAttempt,
            nextRetryAt,
            retryScheduled,
            lifecycle.applicationState,
            lifecycle.status,
            lifecycle.recovering,
            lifecycle.error,
            lifecycle.lastRecoveredAt,
            lifecycle.isActive,
            syncNow,
            updateAutomatic,
            clearHistory,
            resetPreferences,
            retryLoadPreferences,
            cancelScheduledRetry,
            recoverApplicationServices
        ]
    );

    // ======================================
    // CONTEXT PROVIDER
    // ======================================

    return (
        <SyncContext.Provider value={value}>
            {children}
        </SyncContext.Provider>
    );
}

// ==========================================
// USE SYNC HOOK
// ==========================================

export function useSync() {
    const context =
        useContext(SyncContext);

    if (!context) {
        throw new Error(
            "useSync must be used within a SyncProvider."
        );
    }

    return context;
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default SyncContext;