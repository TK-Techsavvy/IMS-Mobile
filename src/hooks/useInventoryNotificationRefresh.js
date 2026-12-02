
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    useSession
} from "../context/SessionContext";

import {
    useNotifications
} from "../context/NotificationContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    refreshInventoryNotifications
} from "../services/notificationRefreshService";

import {
    getSessionVersion
} from "../services/sessionService";

export default function useInventoryNotificationRefresh() {
    const { user } = useSession();

    const { isOnline } = useNetwork();

    const {
        refreshNotifications
    } = useNotifications();

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState(null);

    const mounted = useRef(false);

    const running = useRef(false);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
        };
    }, []);

    const refresh = useCallback(async () => {
        if (running.current) {
            return false;
        }

        if (!isOnline) {
            setError("NETWORK_ERROR");

            return false;
        }

        const version = getSessionVersion();

        running.current = true;

        setRefreshing(true);
        setError(null);

        try {
            const result =
                await refreshInventoryNotifications(
                    user,
                    refreshNotifications
                );

            if (
                !mounted.current ||
                version !== getSessionVersion() ||
                result.cancelled
            ) {
                return false;
            }

            if (
                !result.success ||
                !result.confirmed
            ) {
                setError(
                    result.error ||
                    "syncNotificationFailed"
                );

                return false;
            }

            return true;

        } finally {
            running.current = false;

            if (
                mounted.current &&
                version === getSessionVersion()
            ) {
                setRefreshing(false);
            }
        }
    }, [
        user,
        isOnline,
        refreshNotifications
    ]);

    return {
        refreshing,
        error,
        refresh
    };
}
