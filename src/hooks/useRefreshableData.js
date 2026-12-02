
import {
    useState,
    useRef,
    useEffect,
    useCallback
} from "react";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    getSessionVersion,
    isSessionClosing
} from "../services/sessionService";

import {
    getApiErrorPresentation
} from "../utils/apiErrorUtils";

// ==========================================
// REFRESHABLE DATA HOOK
// ==========================================

export default function useRefreshableData({
    loader,
    refreshVersion = 0,
    enabled = true,
    requiresOnline = true
}) {
    const { t } = usePreferences();

    const { isOnline } = useNetwork();

    // ======================================
    // STATE
    // ======================================

    const [data, setData] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState(null);

    const [lastUpdated, setLastUpdated] =
        useState(null);

    const [stale, setStale] =
        useState(false);

    // ======================================
    // REFERENCES
    // ======================================

    const mounted = useRef(false);

    const focused = useRef(false);

    const running = useRef(false);

    const pending = useRef(false);

    const requestVersion = useRef(0);

    const loaderRef = useRef(loader);

    const translateRef = useRef(t);

    const dataRef = useRef(null);

    const onlineRef = useRef(isOnline);

    const enabledRef = useRef(enabled);

    const requiresOnlineRef =
        useRef(requiresOnline);

    const loadRef = useRef(null);

    // ======================================
    // KEEP REFERENCES CURRENT
    // ======================================

    useEffect(() => {
        loaderRef.current = loader;

        translateRef.current = t;

        onlineRef.current = isOnline;

        enabledRef.current = enabled;

        requiresOnlineRef.current =
            requiresOnline;

    }, [
        loader,
        t,
        isOnline,
        enabled,
        requiresOnline
    ]);

    // ======================================
    // COMPONENT LIFECYCLE
    // ======================================

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;

            focused.current = false;

            pending.current = false;

            requestVersion.current += 1;
        };
    }, []);

    // ======================================
    // LOAD DATA
    // ======================================

    const load = useCallback(
        async (manual = false) => {
            if (
                !mounted.current ||
                !focused.current ||
                !enabledRef.current ||
                isSessionClosing()
            ) {
                return false;
            }

            if (
                requiresOnlineRef.current &&
                !onlineRef.current
            ) {
                setLoading(false);

                setRefreshing(false);

                setStale(
                    dataRef.current !== null
                );

                const offlineError =
                    new Error(
                        "Cannot connect to the IMS server."
                    );

                offlineError.code =
                    "NETWORK_ERROR";

                setError(
                    getApiErrorPresentation(
                        offlineError,
                        translateRef.current
                    )
                );

                return false;
            }

            if (running.current) {
                pending.current = true;

                return false;
            }

            running.current = true;

            pending.current = false;

            const version =
                ++requestVersion.current;

            const sessionVersion =
                getSessionVersion();

            const isCurrent = () => (
                mounted.current &&
                focused.current &&
                enabledRef.current &&
                !isSessionClosing() &&
                requestVersion.current ===
                    version &&
                getSessionVersion() ===
                    sessionVersion
            );

            if (
                manual ||
                dataRef.current !== null
            ) {
                setRefreshing(true);

            } else {
                setLoading(true);
            }

            setError(null);

            try {
                const result =
                    await loaderRef.current();

                if (!isCurrent()) {
                    return false;
                }

                dataRef.current = result;

                setData(result);

                setLastUpdated(
                    new Date().toISOString()
                );

                setStale(false);

                return true;

            } catch (requestError) {
                if (!isCurrent()) {
                    return false;
                }

                const presentation =
                    getApiErrorPresentation(
                        requestError,
                        translateRef.current
                    );

                setStale(
                    dataRef.current !== null
                );

                if (!presentation.cancelled) {
                    setError(presentation);
                }

                return false;

            } finally {
                running.current = false;

                if (
                    mounted.current &&
                    focused.current
                ) {
                    setLoading(false);

                    setRefreshing(false);
                }

                if (
                    pending.current &&
                    mounted.current &&
                    focused.current &&
                    enabledRef.current &&
                    !isSessionClosing()
                ) {
                    pending.current = false;

                    loadRef.current?.(false);
                }
            }
        },
        []
    );

    useEffect(() => {
        loadRef.current = load;
    }, [load]);

    // ======================================
    // REFRESH WHEN SCREEN IS FOCUSED
    // ======================================

    useFocusEffect(
        useCallback(() => {
            focused.current = true;

            if (enabled) {
                load(false);

            } else {
                setLoading(false);
            }

            return () => {
                focused.current = false;

                pending.current = false;

                requestVersion.current += 1;
            };
        }, [
            load,
            enabled,
            refreshVersion,
            isOnline
        ])
    );

    // ======================================
    // MANUAL REFRESH
    // ======================================

    const refresh = useCallback(
        () => load(true),
        [load]
    );

    // ======================================
    // INVALIDATE CURRENT DATA
    // ======================================

    const clearData = useCallback(() => {
        requestVersion.current += 1;

        pending.current = false;

        dataRef.current = null;

        if (mounted.current) {
            setData(null);

            setLastUpdated(null);

            setStale(false);

            setError(null);

            setLoading(false);

            setRefreshing(false);
        }
    }, []);

    return {
        data,

        loading,

        refreshing,

        error,

        lastUpdated,

        stale,

        refresh,

        clearData
    };
}
