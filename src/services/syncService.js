
import {
    loadOfflineInventory,
    getSecureInventoryInfo,
    INVENTORY_SOURCE
} from "./offlineInventoryService";

import {
    getSessionVersion,
    getSessionUserId,
    isSessionClosing
} from "./sessionService";

import {
    getInventoryOperationStatus
} from "./inventoryOperationService";

import {
    INVENTORY_EVENTS,
    publishInventoryEvent
} from "./inventoryEvents";

// ==========================================
// CONFIGURATION
// ==========================================

export const SYNC_STATUS = Object.freeze({
    IDLE: "idle",
    SYNCING: "syncing",
    SUCCESS: "success",
    PARTIAL: "partial",
    FAILED: "failed",
    OFFLINE: "offline"
});

export const SYNC_RETRY_DELAY = 30000;

export const MAX_SYNC_RETRIES = 2;

export const SYNC_RETRY_DELAYS = [
    30000,
    60000
];

const activeRequests = new Map();

// ==========================================
// ERROR CREATION
// ==========================================

function createSyncError(message, code) {
    const error = new Error(message);
    error.code = code;
    return error;
}

// ==========================================
// SESSION VALIDATION
// ==========================================

function verifySession(version) {
    if (
        isSessionClosing() ||
        version !== getSessionVersion()
    ) {
        throw createSyncError(
            "sessionExpired",
            "SESSION_EXPIRED"
        );
    }
}

// ==========================================
// OPERATION VALIDATION
// ==========================================

function verifyOperation(userId, generation) {
    const operation =
        getInventoryOperationStatus(userId);

    if (
        operation.removing ||
        operation.generation !== generation
    ) {
        throw createSyncError(
            "inventoryOperationCancelled",
            "INVENTORY_OPERATION_CANCELLED"
        );
    }
}

// ==========================================
// CANCELLED ERROR CLASSIFICATION
// ==========================================

export function isCancelledSyncError(error) {
    return [
        "INVENTORY_OPERATION_CANCELLED",
        "INVENTORY_REMOVAL_IN_PROGRESS",
        "SESSION_EXPIRED",
        "SESSION_CHANGED",
        "SYNC_CANCELLED",
        "REQUEST_CANCELLED"
    ].includes(error?.code);
}

// ==========================================
// RETRYABLE ERROR CLASSIFICATION
// ==========================================

export function isRetryableSyncError(error) {
    if (isCancelledSyncError(error)) {
        return false;
    }

    const status = Number(error?.status);

    return (
        error?.code === "NETWORK_ERROR" ||
        error?.code === "REQUEST_TIMEOUT" ||
        error?.code === "LIVE_DATA_UNAVAILABLE" ||
        (status >= 500 && status <= 599)
    );
}

// ==========================================
// RETRY DELAY
// ==========================================

export function getSyncRetryDelay(attempt) {
    const index = Math.max(
        0,
        Math.min(
            Math.floor(Number(attempt) || 0),
            SYNC_RETRY_DELAYS.length - 1
        )
    );

    return SYNC_RETRY_DELAYS[index];
}

// ==========================================
// PERFORM SYNCHRONISATION
// ==========================================

async function performSynchronisation(
    user,
    userId,
    version
) {
    const startedAt = Date.now();

    verifySession(version);

    const generation =
        getInventoryOperationStatus(
            userId
        ).generation;

    verifyOperation(userId, generation);

    const result =
        await loadOfflineInventory(user);

    verifySession(version);
    verifyOperation(userId, generation);

    if (
        result?.source !== INVENTORY_SOURCE.LIVE
    ) {
        throw createSyncError(
            "syncLiveDataUnavailable",
            "LIVE_DATA_UNAVAILABLE"
        );
    }

    if (!Array.isArray(result.medicines)) {
        throw createSyncError(
            "invalidInventoryResponse",
            "INVALID_INVENTORY_RESPONSE"
        );
    }

    let cacheSaved = Boolean(
        result.cachedAt &&
        result.encrypted === true &&
        !result.cacheWarning
    );

    let cacheWarning =
        result.cacheWarning || null;

    // Confirm encrypted storage.

    if (cacheSaved) {
        try {
            const information =
                await getSecureInventoryInfo(user);

            verifySession(version);
            verifyOperation(userId, generation);

            cacheSaved = Boolean(
                information.available &&
                information.encrypted &&
                information.cachedAt === result.cachedAt &&
                Number(information.count) ===
                    result.medicines.length
            );

            if (!cacheSaved) {
                cacheWarning =
                    "syncCacheVerificationFailed";
            }

        } catch (error) {
            verifySession(version);
            verifyOperation(userId, generation);

            if (isCancelledSyncError(error)) {
                throw error;
            }

            cacheSaved = false;

            cacheWarning =
                "syncCacheVerificationFailed";
        }
    }

    verifySession(version);
    verifyOperation(userId, generation);

    // Notify live inventory subscribers.
    // This event means live retrieval succeeded,
    // even if the local cache could not be saved.

    const inventoryEvent =
        publishInventoryEvent(
            userId,
            INVENTORY_EVENTS.LIVE_UPDATED
        );

    return {
        userId,

        sessionVersion: version,

        generation,

        inventoryVersion:
            inventoryEvent.version,

        medicines: result.medicines,

        count: result.medicines.length,

        cachedAt: result.cachedAt || null,

        cacheSaved,

        cacheWarning:
            cacheWarning ||
            (
                !cacheSaved
                    ? "inventoryCacheSaveFailed"
                    : null
            ),

        completedAt:
            new Date().toISOString(),

        duration:
            Date.now() - startedAt
    };
}

// ==========================================
// PUBLIC SYNCHRONISATION
// ==========================================

export async function synchroniseInventory(user) {
    const userId = Number(
        getSessionUserId(user)
    );

    if (
        !Number.isSafeInteger(userId) ||
        userId <= 0
    ) {
        throw createSyncError(
            "invalidAccount",
            "INVALID_ACCOUNT"
        );
    }

    const version = getSessionVersion();

    verifySession(version);

    const requestKey =
        `${userId}:${version}`;

    const existing =
        activeRequests.get(requestKey);

    if (existing) {
        return existing;
    }

    const request =
        performSynchronisation(
            user,
            userId,
            version
        );

    activeRequests.set(
        requestKey,
        request
    );

    try {
        return await request;

    } finally {
        if (
            activeRequests.get(requestKey) ===
            request
        ) {
            activeRequests.delete(requestKey);
        }
    }
}

// ==========================================
// VALIDATE SYNCHRONISATION RESULT
// ==========================================

export function isSyncResultCurrent(result) {
    if (
        !result ||
        isSessionClosing() ||
        result.sessionVersion !==
            getSessionVersion()
    ) {
        return false;
    }

    const operation =
        getInventoryOperationStatus(
            result.userId
        );

    return (
        !operation.removing &&
        operation.generation ===
            result.generation
    );
}

// ==========================================
// ACTIVE SYNCHRONISATION STATUS
// ==========================================

export function isSynchronisationRunning(user) {
    const userId = Number(
        getSessionUserId(user)
    );

    return activeRequests.has(
        `${userId}:${getSessionVersion()}`
    );
}
