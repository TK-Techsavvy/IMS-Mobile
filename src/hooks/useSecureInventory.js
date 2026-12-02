
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import { useSession } from "../context/SessionContext";

import {
    getSessionUserId
} from "../services/sessionService";

import {
    getSecureInventoryInfo
} from "../services/offlineInventoryService";

import {
    INVENTORY_EVENTS,
    publishInventoryEvent
} from "../services/inventoryEvents";

import useInventoryVersion from "./useInventoryVersion";

import useRefreshableData from "./useRefreshableData";

export default function useSecureInventory() {
    const { user } = useSession();

    const userId = Number(getSessionUserId(user));

    const { version, event } = useInventoryVersion();

    const [now, setNow] = useState(Date.now());

    const notifiedExpiry = useRef(null);

    const loader = useCallback(
        () => getSecureInventoryInfo(user),
        [user]
    );

    const result = useRefreshableData({
        loader,

        refreshVersion: version,

        enabled:
            Number.isSafeInteger(userId) &&
            userId > 0,

        requiresOnline: false
    });

    const expiresAt = result.data?.expiresAt;

    const expiryTime = expiresAt
        ? new Date(expiresAt).getTime()
        : null;

    const expired = (
        Number.isFinite(expiryTime) &&
        now >= expiryTime
    );

    const available = Boolean(
        result.data?.available &&
        !expired
    );

    // Update the cache validity countdown.

    useEffect(() => {
        const timer = setInterval(
            () => setNow(Date.now()),
            1000
        );

        return () => clearInterval(timer);
    }, []);

    // Immediately discard removed cache information.

    useEffect(() => {
        if (
            event?.type === INVENTORY_EVENTS.CACHE_REMOVED ||
            event?.type === INVENTORY_EVENTS.CACHE_EXPIRED
        ) {
            result.clearData();
            result.refresh();
        }
    }, [
        event,
        result.clearData,
        result.refresh
    ]);

    // Notify other components once expiry is detected.

    useEffect(() => {
        if (
            !expired ||
            !expiresAt ||
            notifiedExpiry.current === expiresAt ||
            !Number.isSafeInteger(userId) ||
            userId <= 0
        ) {
            return;
        }

        notifiedExpiry.current = expiresAt;

        result.clearData();

        publishInventoryEvent(
            userId,
            INVENTORY_EVENTS.CACHE_EXPIRED
        );

        result.refresh();

    }, [
        expired,
        expiresAt,
        userId,
        result.clearData,
        result.refresh
    ]);

    return {
        ...result,

        information:
            available ? result.data : null,

        available,

        expired,

        now,

        remainingMs:
            available
                ? Math.max(0, expiryTime - now)
                : 0
    };
}
