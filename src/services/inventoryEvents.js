
export const INVENTORY_EVENTS = Object.freeze({
    LIVE_UPDATED: "LIVE_UPDATED",
    CACHE_UPDATED: "CACHE_UPDATED",
    CACHE_REMOVED: "CACHE_REMOVED",
    CACHE_EXPIRED: "CACHE_EXPIRED"
});

const listeners = new Set();

const accountVersions = new Map();

// ==========================================
// VALIDATE ACCOUNT
// ==========================================

function validateAccountId(userId) {
    const id = Number(userId);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        throw new Error("invalidAccount");
    }

    return id;
}

// ==========================================
// GET INVENTORY VERSION
// ==========================================

export function getInventoryVersion(userId) {
    const id = validateAccountId(userId);

    return accountVersions.get(id) || 0;
}

// ==========================================
// SUBSCRIBE TO INVENTORY EVENTS
// ==========================================

export function subscribeToInventoryEvents(
    listener
) {
    if (typeof listener !== "function") {
        throw new TypeError(
            "Inventory listener must be a function."
        );
    }

    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

// ==========================================
// PUBLISH INVENTORY EVENT
// ==========================================

export function publishInventoryEvent(
    userId,
    type
) {
    const id = validateAccountId(userId);

    if (
        !Object.values(INVENTORY_EVENTS)
            .includes(type)
    ) {
        throw new Error(
            "Invalid inventory event."
        );
    }

    const version =
        getInventoryVersion(id) + 1;

    accountVersions.set(id, version);

    const event = Object.freeze({
        userId: id,

        type,

        version,

        timestamp:
            new Date().toISOString()
    });

    for (const listener of [...listeners]) {
        try {
            listener(event);

        } catch (error) {
            if (__DEV__) {
                console.warn(
                    "Inventory listener failed."
                );
            }
        }
    }

    return event;
}
