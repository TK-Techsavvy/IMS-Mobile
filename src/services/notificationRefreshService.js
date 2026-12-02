
import {
    getSessionUserId,
    getSessionVersion,
    isSessionClosing
} from "./sessionService";

const activeRefreshes = new Map();

// ==========================================
// SESSION CHECK
// ==========================================

function isCurrentSession(version) {
    return (
        !isSessionClosing() &&
        version === getSessionVersion()
    );
}

// ==========================================
// COORDINATED NOTIFICATION REFRESH
// ==========================================

export async function refreshInventoryNotifications(
    user,
    refreshNotifications
) {
    const userId = Number(
        getSessionUserId(user)
    );

    const version = getSessionVersion();

    if (
        !Number.isSafeInteger(userId) ||
        userId <= 0 ||
        !isCurrentSession(version) ||
        typeof refreshNotifications !== "function"
    ) {
        return {
            success: false,
            cancelled: true
        };
    }

    const key =
        `${userId}:${version}`;

    const existing =
        activeRefreshes.get(key);

    if (existing) {
        return existing;
    }

    const request = (async () => {
        try {
            const result =
                await refreshNotifications();

            if (!isCurrentSession(version)) {
                return {
                    success: false,
                    cancelled: true
                };
            }

            if (
                result === false ||
                result?.success === false ||
                result?.error
            ) {
                return {
                    success: false,
                    cancelled: false,
                    error:
                        "syncNotificationFailed"
                };
            }

            return {
                success: true,

                cancelled: false,

                // Some existing notification providers
                // do not return a success indicator.
                confirmed:
                    result?.success === true ||
                    result === true,

                completedAt:
                    new Date().toISOString()
            };

        } catch {
            if (!isCurrentSession(version)) {
                return {
                    success: false,
                    cancelled: true
                };
            }

            return {
                success: false,
                cancelled: false,
                error: "syncNotificationFailed"
            };
        }
    })();

    activeRefreshes.set(key, request);

    try {
        return await request;

    } finally {
        if (
            activeRefreshes.get(key) === request
        ) {
            activeRefreshes.delete(key);
        }
    }
}

// ==========================================
// REFRESH STATUS
// ==========================================

export function isNotificationRefreshRunning(user) {
    const userId = Number(
        getSessionUserId(user)
    );

    return activeRefreshes.has(
        `${userId}:${getSessionVersion()}`
    );
}
