
import { getMedicines } from "../api/api";

import {
    getSessionVersion,
    getSessionUserId,
    getStoredToken,
    getStoredUser,
    isValidLocalSession,
    isSessionClosing,
    getTokenExpiration
} from "./sessionService";

import {
    saveInventoryCache,
    getInventoryCache,
    getInventoryCacheInfo,
    purgeInventoryCache
} from "../database/inventoryCache";

import {
    beginInventoryDownload,
    isInventoryDownloadValid,
    finishInventoryDownload,
    beginInventoryRemoval,
    finishInventoryRemoval,
    isInventoryRemovalInProgress,
    getInventoryOperationStatus
} from "./inventoryOperationService";

import {
    INVENTORY_EVENTS,
    publishInventoryEvent
} from "./inventoryEvents";

// ==========================================
// INVENTORY SOURCES
// ==========================================

export const INVENTORY_SOURCE = Object.freeze({
    LIVE: "live",
    CACHE: "cache"
});

// ==========================================
// ERROR CREATION
// ==========================================

function createServiceError(message, code) {
    const error = new Error(message);
    error.code = code;
    return error;
}

// ==========================================
// SESSION VALIDATION
// ==========================================

async function requireSession(user) {
    const version = getSessionVersion();
    const userId = Number(getSessionUserId(user));

    if (
        isSessionClosing() ||
        !Number.isSafeInteger(userId) ||
        userId <= 0
    ) {
        throw createServiceError(
            "sessionExpired",
            "SESSION_EXPIRED"
        );
    }

    const [token, storedUser] = await Promise.all([
        getStoredToken(),
        getStoredUser()
    ]);

    if (
        isSessionClosing() ||
        version !== getSessionVersion() ||
        !token ||
        !storedUser ||
        Number(getSessionUserId(storedUser)) !== userId ||
        !isValidLocalSession(token, storedUser)
    ) {
        throw createServiceError(
            "sessionExpired",
            "SESSION_EXPIRED"
        );
    }

    const expiresAt = getTokenExpiration(token);

    if (
        !Number.isFinite(expiresAt) ||
        expiresAt <= Date.now()
    ) {
        throw createServiceError(
            "sessionExpired",
            "SESSION_EXPIRED"
        );
    }

    return {
        userId,
        version,
        expiresAt
    };
}

function isSessionValid(session) {
    return (
        Boolean(session) &&
        !isSessionClosing() &&
        session.version === getSessionVersion() &&
        Date.now() < session.expiresAt
    );
}

function verifySession(session) {
    if (!isSessionValid(session)) {
        throw createServiceError(
            "sessionExpired",
            "SESSION_EXPIRED"
        );
    }
}

// ==========================================
// DOWNLOAD VALIDATION
// ==========================================

function verifyDownload(session, operation) {
    verifySession(session);

    if (!isInventoryDownloadValid(operation)) {
        throw createServiceError(
            "inventoryOperationCancelled",
            "INVENTORY_OPERATION_CANCELLED"
        );
    }
}

function createWriteGuard(session, operation) {
    return () => (
        isSessionValid(session) &&
        isInventoryDownloadValid(operation)
    );
}

// ==========================================
// CACHE READ VALIDATION
// ==========================================

function getReadGeneration(session) {
    verifySession(session);

    const operation =
        getInventoryOperationStatus(session.userId);

    if (operation.removing) {
        throw createServiceError(
            "inventoryRemovalInProgress",
            "INVENTORY_REMOVAL_IN_PROGRESS"
        );
    }

    return operation.generation;
}

function verifyCacheRead(session, generation) {
    verifySession(session);

    const operation =
        getInventoryOperationStatus(session.userId);

    if (
        operation.removing ||
        operation.generation !== generation
    ) {
        throw createServiceError(
            "inventoryOperationCancelled",
            "INVENTORY_OPERATION_CANCELLED"
        );
    }
}

// ==========================================
// OFFLINE FALLBACK
// ==========================================

function canUseCache(error) {
    const status = Number(error?.status);

    if (
        status === 401 ||
        status === 403 ||
        error?.code === "SESSION_EXPIRED" ||
        error?.code === "SESSION_CHANGED" ||
        error?.code === "INVENTORY_OPERATION_CANCELLED" ||
        error?.code === "INVENTORY_REMOVAL_IN_PROGRESS"
    ) {
        return false;
    }

    return (
        error?.code === "NETWORK_ERROR" ||
        error?.code === "REQUEST_TIMEOUT" ||
        (status >= 500 && status <= 599)
    );
}

// ==========================================
// CACHE RESPONSE
// ==========================================

function buildCacheResponse(cache) {
    return {
        medicines: cache.medicines,
        count: cache.count,
        source: INVENTORY_SOURCE.CACHE,
        readOnly: true,
        cachedAt: cache.cachedAt,
        encrypted: cache.encrypted === true,
        cacheWarning: null
    };
}

// ==========================================
// DOWNLOAD INVENTORY
// ==========================================

export async function loadOfflineInventory(user) {
    const session = await requireSession(user);

    const operation =
        beginInventoryDownload(session.userId);

    const canWrite =
        createWriteGuard(session, operation);

    try {
        verifyDownload(session, operation);

        let medicines;

        try {
            medicines = await getMedicines();

        } catch (error) {
            verifyDownload(session, operation);

            if (!canUseCache(error)) {
                throw error;
            }

            const cache =
                await getInventoryCache(session.userId);

            verifyDownload(session, operation);

            if (!cache) {
                throw error;
            }

            return buildCacheResponse(cache);
        }

        verifyDownload(session, operation);

        if (!Array.isArray(medicines)) {
            throw createServiceError(
                "invalidInventoryResponse",
                "INVALID_INVENTORY_RESPONSE"
            );
        }

        let cachedAt = null;
        let encrypted = false;
        let cacheWarning = null;

        try {
            const saved = await saveInventoryCache(
                session.userId,
                medicines,
                canWrite
            );

            verifyDownload(session, operation);

            cachedAt = saved.cachedAt;
            encrypted = true;

        } catch (error) {
            verifyDownload(session, operation);

            cacheWarning = "inventoryCacheSaveFailed";
        }

        verifyDownload(session, operation);

        if (encrypted && cachedAt) {
            publishInventoryEvent(
                session.userId,
                INVENTORY_EVENTS.CACHE_UPDATED
            );
        }

        return {
            medicines,
            count: medicines.length,
            source: INVENTORY_SOURCE.LIVE,
            readOnly: true,
            cachedAt,
            encrypted,
            cacheWarning
        };

    } finally {
        finishInventoryDownload(operation);
    }
}

// ==========================================
// READ OFFLINE INVENTORY
// ==========================================

export async function readOfflineInventory(user) {
    const session = await requireSession(user);

    const generation =
        getReadGeneration(session);

    const cache =
        await getInventoryCache(session.userId);

    verifyCacheRead(session, generation);

    if (!cache) {
        return null;
    }

    return buildCacheResponse(cache);
}

// ==========================================
// SECURE INVENTORY INFORMATION
// ==========================================

export async function getSecureInventoryInfo(user) {
    const session = await requireSession(user);

    const generation =
        getReadGeneration(session);

    const information =
        await getInventoryCacheInfo(session.userId);

    verifyCacheRead(session, generation);

    return information;
}

// ==========================================
// OFFLINE INVENTORY INFORMATION
// ==========================================

export async function getOfflineInventoryInfo(user) {
    const information =
        await getSecureInventoryInfo(user);

    return {
        available: information.available,
        count: information.count,
        cachedAt: information.cachedAt,
        encrypted: information.encrypted
    };
}

// ==========================================
// REMOVE INVENTORY
// ==========================================

export async function removeOfflineInventory(user) {
    const session = await requireSession(user);

    verifySession(session);

    const operation =
        beginInventoryRemoval(session.userId);

    let removed = false;

    try {
        verifySession(session);

        await purgeInventoryCache(session.userId);

        removed = true;

    } finally {
        finishInventoryRemoval(operation);
    }

    if (removed && isSessionValid(session)) {
        publishInventoryEvent(
            session.userId,
            INVENTORY_EVENTS.CACHE_REMOVED
        );
    }

    verifySession(session);

    return {
        success: true
    };
}

// ==========================================
// OPERATION INFORMATION
// ==========================================

export async function getOfflineOperationInfo(user) {
    const session = await requireSession(user);

    return {
        userId: session.userId,

        removing:
            isInventoryRemovalInProgress(
                session.userId
            )
    };
}
