
import * as SecureStore from "expo-secure-store";

export const DEFAULT_SYNC_PREFERENCES =
    Object.freeze({

        automatic: true,

        lastSynced: null,

        recordCount: null

    });

let storageQueue = Promise.resolve();

// ==========================================
// SERIALISE STORAGE OPERATIONS
// ==========================================

function queueStorage(operation) {

    const task = storageQueue.then(
        operation,
        operation
    );

    storageQueue = task.catch(() => {});

    return task;
}

// ==========================================
// VALIDATE ACCOUNT
// ==========================================

function getStorageKey(userId) {

    const id = Number(userId);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {

        throw new Error(
            "Invalid synchronisation account."
        );
    }

    return `ims_sync_preferences_v1_${id}`;
}

// ==========================================
// VALIDATE TIMESTAMP
// ==========================================

function validateTimestamp(value) {

    if (
        typeof value !== "string" ||
        !value
    ) {

        return null;
    }

    const timestamp =
        new Date(value).getTime();

    if (
        !Number.isFinite(timestamp) ||
        timestamp > Date.now()
    ) {

        return null;
    }

    return new Date(
        timestamp
    ).toISOString();
}

// ==========================================
// VALIDATE RECORD COUNT
// ==========================================

function validateRecordCount(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return null;
    }

    const count = Number(value);

    return (
        Number.isSafeInteger(count) &&
        count >= 0
    )
        ? count
        : null;
}

// ==========================================
// NORMALISE PREFERENCES
// ==========================================

function normalisePreferences(value) {

    const lastSynced =
        validateTimestamp(
            value?.lastSynced
        );

    return {

        automatic:

            typeof value?.automatic === "boolean"

                ? value.automatic

                : DEFAULT_SYNC_PREFERENCES.automatic,

        lastSynced,

        recordCount:

            lastSynced

                ? validateRecordCount(
                    value?.recordCount
                )

                : null
    };
}

// ==========================================
// INTERNAL PREFERENCE READER
// ==========================================

async function readPreferences(key) {

    const stored =
        await SecureStore.getItemAsync(
            key
        );

    if (!stored) {

        return {
            ...DEFAULT_SYNC_PREFERENCES
        };
    }

    const parsed = JSON.parse(stored);

    if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
    ) {

        throw new Error(
            "syncPreferencesInvalid"
        );
    }

    return normalisePreferences(
        parsed
    );
}

// ==========================================
// LOAD SYNCHRONISATION PREFERENCES
// ==========================================

export function getSyncPreferences(
    userId
) {

    const key =
        getStorageKey(userId);

    return queueStorage(
        () => readPreferences(key)
    );
}

// ==========================================
// SAVE SYNCHRONISATION PREFERENCES
// ==========================================

export function saveSyncPreferences(
    userId,
    preferences
) {

    const key =
        getStorageKey(userId);

    return queueStorage(async () => {

        const current =
            await readPreferences(key);

        const updated =
            normalisePreferences({

                ...current,

                ...preferences

            });

        await SecureStore.setItemAsync(

            key,

            JSON.stringify(updated)

        );

        return updated;

    });
}

// ==========================================
// SAVE AUTOMATIC SYNC PREFERENCE
// ==========================================

export function saveAutomaticSync(
    userId,
    automatic
) {

    if (
        typeof automatic !== "boolean"
    ) {

        throw new Error(
            "Invalid automatic sync preference."
        );
    }

    return saveSyncPreferences(

        userId,

        { automatic }

    );
}

// ==========================================
// SAVE SUCCESSFUL SYNC INFORMATION
// ==========================================

export function saveSuccessfulSync(
    userId,
    timestamp,
    count
) {

    const lastSynced =
        validateTimestamp(timestamp);

    const recordCount =
        validateRecordCount(count);

    if (
        !lastSynced ||
        recordCount === null
    ) {

        throw new Error(
            "Invalid synchronisation information."
        );
    }

    return saveSyncPreferences(

        userId,

        {

            lastSynced,

            recordCount

        }

    );
}

// ==========================================
// CLEAR SYNCHRONISATION HISTORY
// ==========================================

export function clearSyncHistory(
    userId
) {

    return saveSyncPreferences(

        userId,

        {

            lastSynced: null,

            recordCount: null

        }

    );
}

// ==========================================
// RESET SYNCHRONISATION PREFERENCES
// ==========================================

export function resetSyncPreferences(
    userId
) {

    const key =
        getStorageKey(userId);

    return queueStorage(async () => {

        await SecureStore.deleteItemAsync(
            key
        );

        return {

            ...DEFAULT_SYNC_PREFERENCES

        };

    });
}
