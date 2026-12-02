
import * as SecureStore from "expo-secure-store";

import {
    purgeInventoryCache,
    purgeExpiredInventory
} from "../database/inventoryCache";

const CLEANUP_KEY = "ims_pending_storage_cleanup";

let cleanupQueue = Promise.resolve();

// ==========================================
// SERIALISE CLEANUP OPERATIONS
// ==========================================

function queueCleanup(operation) {

    const task = cleanupQueue.then(
        operation,
        operation
    );

    cleanupQueue = task.catch(() => {});

    return task;
}

// ==========================================
// VALIDATE ACCOUNT ID
// ==========================================

function validateAccountId(value) {

    const id = Number(value);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {

        throw new Error(
            "Invalid storage account."
        );
    }

    return id;
}

// ==========================================
// READ PENDING CLEANUP
// ==========================================

async function readPendingCleanup() {

    const stored =
        await SecureStore.getItemAsync(
            CLEANUP_KEY
        );

    if (!stored) {
        return [];
    }

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) {

        throw new Error(
            "Invalid pending cleanup records."
        );
    }

    return [
        ...new Set(
            parsed.map(validateAccountId)
        )
    ];
}

// ==========================================
// SAVE PENDING CLEANUP
// ==========================================

async function savePendingCleanup(ids) {

    const uniqueIds = [
        ...new Set(
            ids.map(validateAccountId)
        )
    ];

    if (uniqueIds.length === 0) {

        await SecureStore.deleteItemAsync(
            CLEANUP_KEY
        );

        return;
    }

    await SecureStore.setItemAsync(
        CLEANUP_KEY,
        JSON.stringify(uniqueIds)
    );
}

// ==========================================
// REGISTER ACCOUNT FOR CLEANUP
// ==========================================

export function registerStorageCleanup(userId) {

    const accountId =
        validateAccountId(userId);

    return queueCleanup(async () => {

        const pending =
            await readPendingCleanup();

        await savePendingCleanup([
            ...pending,
            accountId
        ]);

    });
}

// ==========================================
// EXECUTE PENDING CLEANUP
// ==========================================

export function retryPendingStorageCleanup() {

    return queueCleanup(async () => {

        const pending =
            await readPendingCleanup();

        const failed = [];

        let removed = 0;

        for (const accountId of pending) {

            try {

                await purgeInventoryCache(
                    accountId
                );

                removed++;

            } catch {

                failed.push(accountId);
            }
        }

        await savePendingCleanup(failed);

        return {

            success: failed.length === 0,

            removed,

            pending: failed.length
        };

    });
}

// ==========================================
// CLEAR ACCOUNT STORAGE
// ==========================================

export async function clearAccountStorage(
    userId
) {

    await registerStorageCleanup(userId);

    const result =
        await retryPendingStorageCleanup();

    if (!result.success) {

        throw new Error(
            "secureStorageCleanupFailed"
        );
    }

    return result;
}

// ==========================================
// CHECK PENDING CLEANUP
// ==========================================

export function hasPendingStorageCleanup() {

    return queueCleanup(async () => {

        const pending =
            await readPendingCleanup();

        return pending.length > 0;

    });
}

// ==========================================
// INITIALISE SECURE STORAGE
// ==========================================

export async function initialiseSecureStorage() {

    const cleanup =
        await retryPendingStorageCleanup();

    if (!cleanup.success) {

        throw new Error(
            "secureStorageCleanupFailed"
        );
    }

    const expired =
        await purgeExpiredInventory();

    return {

        success: true,

        removedAccounts:
            cleanup.removed,

        expiredRecords:
            expired.removed
    };
}
