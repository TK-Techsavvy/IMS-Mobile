
import {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    useSession
} from "../context/SessionContext";

import {
    getSessionUserId
} from "../services/sessionService";

import {
    readOfflineInventory
} from "../services/offlineInventoryService";

import {
    INVENTORY_EVENTS
} from "../services/inventoryEvents";

import useInventoryVersion from "./useInventoryVersion";

import useRefreshableData from "./useRefreshableData";

const CACHE_VALIDITY_MS =
    24 * 60 * 60 * 1000;

export default function useCachedInventory() {
    const { user } = useSession();

    const userId = Number(getSessionUserId(user));

    const { version, event } = useInventoryVersion();

    const [now, setNow] = useState(Date.now());

    const loader = useCallback(
        () => readOfflineInventory(user),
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

    const cachedAt = result.data?.cachedAt;

    const cachedTime = cachedAt
        ? new Date(cachedAt).getTime()
        : null;

    const age = Number.isFinite(cachedTime)
        ? now - cachedTime
        : null;

    const valid = (
        age !== null &&
        age >= 0 &&
        age < CACHE_VALIDITY_MS
    );

    useEffect(() => {
        const timer = setInterval(
            () => setNow(Date.now()),
            1000
        );

        return () => clearInterval(timer);
    }, []);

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

    const medicines = (
        valid &&
        Array.isArray(result.data?.medicines)
    )
        ? result.data.medicines
        : [];

    return {
        ...result,

        medicines,

        available:
            valid && Boolean(result.data),

        count: medicines.length,

        cachedAt:
            valid ? cachedAt : null,

        expired:
            age !== null &&
            age >= CACHE_VALIDITY_MS,

        readOnly: true
    };
}
