
import * as SQLite from "expo-sqlite";

import {
    encryptInventory,
    decryptInventory,
    deleteInventoryKey,
    ENCRYPTION_ALGORITHM,
    ENCRYPTION_VERSION
} from "../security/inventoryEncryption";

// ==========================================
// DATABASE CONFIGURATION
// ==========================================

const DATABASE_NAME = "ims_inventory.db";

export const CACHE_VERSION = 2;

export const MAX_CACHE_AGE =
    24 * 60 * 60 * 1000;

let databasePromise = null;

let operationQueue = Promise.resolve();

// ==========================================
// SERIALISE DATABASE OPERATIONS
// ==========================================

function queueOperation(operation) {

    const result = operationQueue.then(
        operation,
        operation
    );

    operationQueue = result.catch(() => {});

    return result;
}

// ==========================================
// DATABASE INITIALISATION
// ==========================================

async function initialiseDatabase() {

    const db = await SQLite.openDatabaseAsync(
        DATABASE_NAME
    );

    try {

        await db.execAsync(`
            PRAGMA journal_mode = WAL;

            PRAGMA secure_delete = ON;

            CREATE TABLE IF NOT EXISTS inventory_cache (
                user_id INTEGER PRIMARY KEY,
                cache_version INTEGER NOT NULL,
                records TEXT NOT NULL,
                record_count INTEGER NOT NULL,
                cached_at TEXT NOT NULL
            );
        `);

        // ==================================
        // DETECT LEGACY PLAINTEXT CACHE
        // ==================================

        const legacyRecords =
            await db.getFirstAsync(
                `
                SELECT COUNT(*) AS count
                FROM inventory_cache
                WHERE cache_version <> ?
                `,
                CACHE_VERSION
            );

        if (Number(legacyRecords?.count) > 0) {

            // Remove old unencrypted records.

            await db.runAsync(
                `
                DELETE FROM inventory_cache
                WHERE cache_version <> ?
                `,
                CACHE_VERSION
            );

            // Reduce remnants of old plaintext
            // inventory in the SQLite database.

            await db.execAsync(`
                PRAGMA wal_checkpoint(TRUNCATE);

                VACUUM;

                PRAGMA wal_checkpoint(TRUNCATE);
            `);

        }

        // ==================================
        // REMOVE EXPIRED CACHE
        // ==================================

        const cutoff =
            new Date(
                Date.now() - MAX_CACHE_AGE
            ).toISOString();

        const now =
            new Date().toISOString();

        await db.runAsync(
            `
            DELETE FROM inventory_cache
            WHERE cached_at <= ?
               OR cached_at > ?
            `,
            cutoff,
            now
        );

        return db;

    } catch (error) {

        await db.closeAsync()
            .catch(() => {});

        throw error;
    }
}

// ==========================================
// GET DATABASE
// ==========================================

export function getInventoryDatabase() {

    if (!databasePromise) {

        databasePromise =
            initialiseDatabase().catch(error => {

                databasePromise = null;

                throw error;

            });
    }

    return databasePromise;
}

// ==========================================
// VALIDATE ACCOUNT ID
// ==========================================

function validateUserId(value) {

    const userId = Number(value);

    if (
        !Number.isSafeInteger(userId) ||
        userId <= 0
    ) {

        throw new Error(
            "Invalid cache account."
        );
    }

    return userId;
}

// ==========================================
// VALIDATE SESSION WRITE PERMISSION
// PHASE 12.6.3
// ==========================================

function assertCacheWriteAllowed(canWrite) {

    if (
        typeof canWrite !== "function" ||
        canWrite() !== true
    ) {

        throw new Error(
            "sessionExpired"
        );
    }
}

// ==========================================
// SANITISE MEDICINE RECORDS
// ==========================================

function sanitiseMedicine(medicine) {

    if (
        !medicine ||
        typeof medicine !== "object" ||
        medicine.medicine_id == null
    ) {

        return null;
    }

    return {

        medicine_id:
            medicine.medicine_id,

        medicine_name:
            medicine.medicine_name,

        generic_name:
            medicine.generic_name,

        brand_name:
            medicine.brand_name,

        category_id:
            medicine.category_id,

        category_name:
            medicine.category_name,

        dosage:
            medicine.dosage,

        dosage_form:
            medicine.dosage_form,

        strength:
            medicine.strength,

        supplier_id:
            medicine.supplier_id,

        supplier_name:
            medicine.supplier_name,

        location_id:
            medicine.location_id,

        location_name:
            medicine.location_name,

        batch_id:
            medicine.batch_id,

        batch_number:
            medicine.batch_number,

        expiry_date:
            medicine.expiry_date,

        barcode:
            medicine.barcode,

        sku:
            medicine.sku,

        quantity:
            medicine.quantity,

        current_quantity:
            medicine.current_quantity,

        current_stock:
            medicine.current_stock,

        stock_quantity:
            medicine.stock_quantity,

        stock_level:
            medicine.stock_level,

        stock_status:
            medicine.stock_status,

        reorder_level:
            medicine.reorder_level
    };
}

// ==========================================
// VALIDATE CACHE TIMESTAMP
// ==========================================

function getCacheAge(cachedAt) {

    const cachedTime =
        new Date(cachedAt).getTime();

    const age =
        Date.now() - cachedTime;

    if (
        !Number.isFinite(age) ||
        age < 0 ||
        age >= MAX_CACHE_AGE
    ) {

        return null;
    }

    return age;
}

// ==========================================
// INTERNAL CACHE REMOVAL
// ==========================================

async function removeCacheRecord(
    db,
    accountId
) {

    await db.runAsync(
        `
        DELETE FROM inventory_cache
        WHERE user_id = ?
        `,
        accountId
    );
}

// ==========================================
// SAVE ENCRYPTED INVENTORY
// WITH SESSION PROTECTION
// ==========================================

export async function saveInventoryCache(
    userId,
    medicines,
    canWrite
) {

    const accountId =
        validateUserId(userId);

    // Check the session before processing.

    assertCacheWriteAllowed(canWrite);

    if (!Array.isArray(medicines)) {

        throw new Error(
            "Invalid inventory records."
        );
    }

    const records =
        medicines.map(sanitiseMedicine);

    if (records.some(record => !record)) {

        throw new Error(
            "Inventory contains invalid records."
        );
    }

    return queueOperation(async () => {

        // ==================================
        // VERIFY SESSION AFTER QUEUE WAIT
        // ==================================

        assertCacheWriteAllowed(canWrite);

        const db =
            await getInventoryDatabase();

        // Database initialisation may take
        // time, so validate again.

        assertCacheWriteAllowed(canWrite);

        const cachedAt =
            new Date().toISOString();

        // ==================================
        // CREATE AUTHENTICATED PAYLOAD
        // ==================================

        const payload = {

            version: CACHE_VERSION,

            userId: accountId,

            cachedAt,

            count: records.length,

            medicines: records
        };

        // ==================================
        // ENCRYPT INVENTORY
        // ==================================

        const encryptedRecords =
            await encryptInventory(
                accountId,
                payload
            );

        // Encryption may take time.
        // Prevent saving after logout.

        assertCacheWriteAllowed(canWrite);

        // ==================================
        // SAVE ENCRYPTED RECORDS
        // ==================================

        await db.runAsync(
            `
            INSERT INTO inventory_cache (
                user_id,
                cache_version,
                records,
                record_count,
                cached_at
            )

            VALUES (?, ?, ?, ?, ?)

            ON CONFLICT(user_id)
            DO UPDATE SET

                cache_version =
                    excluded.cache_version,

                records =
                    excluded.records,

                record_count =
                    excluded.record_count,

                cached_at =
                    excluded.cached_at
            `,
            accountId,

            CACHE_VERSION,

            encryptedRecords,

            records.length,

            cachedAt
        );

        // ==================================
        // FINAL SESSION VALIDATION
        // ==================================

        // If logout started during the
        // database write, remove the row.

        if (canWrite() !== true) {

            await removeCacheRecord(
                db,
                accountId
            );

            throw new Error(
                "sessionExpired"
            );
        }

        return {

            medicines: records,

            count: records.length,

            cachedAt
        };

    });
}

// ==========================================
// INTERNAL ENCRYPTED CACHE READER
// ==========================================

async function readCacheRecord(
    db,
    accountId
) {

    const row = await db.getFirstAsync(
        `
        SELECT
            cache_version,
            records,
            record_count,
            cached_at

        FROM inventory_cache

        WHERE user_id = ?
        `,
        accountId
    );

    if (!row) {

        return null;
    }

    // ======================================
    // VALIDATE CACHE VERSION
    // ======================================

    if (
        Number(row.cache_version) !==
        CACHE_VERSION
    ) {

        await removeCacheRecord(
            db,
            accountId
        );

        return null;
    }

    // ======================================
    // VALIDATE CACHE EXPIRATION
    // ======================================

    const age =
        getCacheAge(row.cached_at);

    if (age === null) {

        await removeCacheRecord(
            db,
            accountId
        );

        return null;
    }

    // ======================================
    // DECRYPT INVENTORY
    // ======================================

    let payload;

    try {

        payload =
            await decryptInventory(
                accountId,
                row.records
            );

    } catch {

        // Never return unreadable or
        // unauthenticated inventory.
        //
        // Preserve the encrypted row because
        // SecureStore may be temporarily
        // unavailable.

        return null;
    }

    // ======================================
    // VALIDATE AUTHENTICATED METADATA
    // ======================================

    const validPayload =

        payload &&

        payload.version === CACHE_VERSION &&

        Number(payload.userId) === accountId &&

        payload.cachedAt === row.cached_at &&

        Array.isArray(payload.medicines) &&

        payload.count ===
            payload.medicines.length &&

        Number(row.record_count) ===
            payload.medicines.length;

    if (!validPayload) {

        await removeCacheRecord(
            db,
            accountId
        );

        return null;
    }

    // ======================================
    // VALIDATE MEDICINE RECORDS
    // ======================================

    const validRecords =
        payload.medicines.every(
            medicine =>
                medicine &&
                typeof medicine === "object" &&
                medicine.medicine_id != null
        );

    if (!validRecords) {

        await removeCacheRecord(
            db,
            accountId
        );

        return null;
    }

    // Recheck expiration after decryption.

    const currentAge =
        getCacheAge(payload.cachedAt);

    if (currentAge === null) {

        await removeCacheRecord(
            db,
            accountId
        );

        return null;
    }

    // ======================================
    // RETURN DECRYPTED INVENTORY
    // ======================================

    return {

        medicines:
            payload.medicines,

        count:
            payload.medicines.length,

        cachedAt:
            payload.cachedAt,

        age:
            currentAge,

        encrypted: true,

        encryptionAlgorithm:
            ENCRYPTION_ALGORITHM,

        encryptionVersion:
            ENCRYPTION_VERSION
    };
}

// ==========================================
// READ ENCRYPTED INVENTORY
// ==========================================

export async function getInventoryCache(
    userId
) {

    const accountId =
        validateUserId(userId);

    return queueOperation(async () => {

        const db =
            await getInventoryDatabase();

        return readCacheRecord(
            db,
            accountId
        );

    });
}

// ==========================================
// GET SECURE STORAGE INFORMATION
// ==========================================

export async function getInventoryCacheInfo(
    userId
) {

    const accountId =
        validateUserId(userId);

    return queueOperation(async () => {

        const db =
            await getInventoryDatabase();

        const cache =
            await readCacheRecord(
                db,
                accountId
            );

        // ==================================
        // NO AVAILABLE CACHE
        // ==================================

        if (!cache) {

            return {

                available: false,

                count: 0,

                cachedAt: null,

                expiresAt: null,

                storageBytes: 0,

                encrypted: false,

                encryptionAlgorithm:
                    ENCRYPTION_ALGORITHM,

                cacheValidityHours: 24
            };
        }

        // ==================================
        // CALCULATE ENCRYPTED STORAGE SIZE
        // ==================================

        const storage =
            await db.getFirstAsync(
                `
                SELECT
                    LENGTH(
                        CAST(records AS BLOB)
                    ) AS storage_bytes

                FROM inventory_cache

                WHERE user_id = ?
                `,
                accountId
            );

        // ==================================
        // CALCULATE EXPIRATION
        // ==================================

        const expiresAt =
            new Date(
                new Date(
                    cache.cachedAt
                ).getTime() +
                MAX_CACHE_AGE
            ).toISOString();

        // ==================================
        // RETURN STORAGE INFORMATION
        // ==================================

        return {

            available: true,

            count:
                cache.count,

            cachedAt:
                cache.cachedAt,

            expiresAt,

            age:
                cache.age,

            storageBytes:
                Number(
                    storage?.storage_bytes || 0
                ),

            encrypted: true,

            encryptionAlgorithm:
                ENCRYPTION_ALGORITHM,

            encryptionVersion:
                ENCRYPTION_VERSION,

            cacheValidityHours: 24
        };

    });
}

// ==========================================
// CLEAR ACCOUNT CACHE
// ==========================================

export async function clearInventoryCache(
    userId
) {

    const accountId =
        validateUserId(userId);

    return queueOperation(async () => {

        const db =
            await getInventoryDatabase();

        await removeCacheRecord(
            db,
            accountId
        );

        await db.execAsync(`
            PRAGMA wal_checkpoint(TRUNCATE);
        `);

    });
}

// ==========================================
// SECURELY PURGE ACCOUNT CACHE
// AND ENCRYPTION KEY
// ==========================================

export async function purgeInventoryCache(
    userId
) {

    const accountId =
        validateUserId(userId);

    return queueOperation(async () => {

        // ==================================
        // DESTROY ENCRYPTION KEY FIRST
        // ==================================

        await deleteInventoryKey(
            accountId
        );

        // ==================================
        // REMOVE ENCRYPTED INVENTORY
        // ==================================

        const db =
            await getInventoryDatabase();

        await removeCacheRecord(
            db,
            accountId
        );

        // ==================================
        // CHECKPOINT SQLITE WAL
        // ==================================

        await db.execAsync(`
            PRAGMA wal_checkpoint(TRUNCATE);
        `);

    });
}

// ==========================================
// REMOVE EXPIRED INVENTORY
// ==========================================

export async function purgeExpiredInventory() {

    return queueOperation(async () => {

        const db =
            await getInventoryDatabase();

        const cutoff =
            new Date(
                Date.now() - MAX_CACHE_AGE
            ).toISOString();

        const now =
            new Date().toISOString();

        const result =
            await db.runAsync(
                `
                DELETE FROM inventory_cache

                WHERE cached_at <= ?
                   OR cached_at > ?
                   OR cache_version <> ?
                `,
                cutoff,

                now,

                CACHE_VERSION
            );

        return {

            removed:
                Number(result.changes || 0)
        };

    });
}

// ==========================================
// CLEAR ALL CACHED INVENTORY
// ==========================================

export async function clearAllInventoryCache() {

    return queueOperation(async () => {

        const db =
            await getInventoryDatabase();

        await db.runAsync(
            "DELETE FROM inventory_cache"
        );

        await db.execAsync(`
            PRAGMA wal_checkpoint(TRUNCATE);
        `);

    });
}
