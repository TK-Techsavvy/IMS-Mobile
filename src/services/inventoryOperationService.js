
const accountOperations = new Map();

// ==========================================
// VALIDATE ACCOUNT
// ==========================================

function validateAccountId(userId) {

    const accountId = Number(userId);

    if (
        !Number.isSafeInteger(accountId) ||
        accountId <= 0
    ) {
        throw new Error("invalidAccount");
    }

    return accountId;
}

// ==========================================
// ACCOUNT OPERATION STATE
// ==========================================

function getAccountState(userId) {

    const accountId =
        validateAccountId(userId);

    if (!accountOperations.has(accountId)) {

        accountOperations.set(accountId, {

            generation: 0,

            activeDownloads: new Set(),

            removalOperation: null,

            lastOperationAt: null

        });
    }

    return accountOperations.get(accountId);
}

// ==========================================
// OPERATION ERROR
// ==========================================

function createOperationError(code) {

    const error = new Error(code);

    error.code = code;

    return error;
}

// ==========================================
// BEGIN INVENTORY DOWNLOAD
// ==========================================

export function beginInventoryDownload(userId) {

    const accountId =
        validateAccountId(userId);

    const state =
        getAccountState(accountId);

    if (state.removalOperation) {

        throw createOperationError(
            "INVENTORY_REMOVAL_IN_PROGRESS"
        );
    }

    const operation = Object.freeze({

        userId: accountId,

        generation: state.generation,

        token: Symbol("inventoryDownload"),

        startedAt: Date.now()

    });

    state.activeDownloads.add(
        operation.token
    );

    state.lastOperationAt =
        Date.now();

    return operation;
}

// ==========================================
// VALIDATE INVENTORY DOWNLOAD
// ==========================================

export function isInventoryDownloadValid(
    operation
) {

    if (!operation) {

        return false;
    }

    const state =
        accountOperations.get(
            operation.userId
        );

    if (!state) {

        return false;
    }

    return (

        !state.removalOperation &&

        state.generation ===
            operation.generation &&

        state.activeDownloads.has(
            operation.token
        )

    );
}

// ==========================================
// FINISH INVENTORY DOWNLOAD
// ==========================================

export function finishInventoryDownload(
    operation
) {

    if (!operation) {

        return;
    }

    const state =
        accountOperations.get(
            operation.userId
        );

    if (!state) {

        return;
    }

    state.activeDownloads.delete(
        operation.token
    );

    state.lastOperationAt =
        Date.now();
}

// ==========================================
// INVALIDATE EXISTING DOWNLOADS
// ==========================================

export function invalidateInventoryDownloads(
    userId
) {

    const state =
        getAccountState(userId);

    state.generation += 1;

    state.activeDownloads.clear();

    state.lastOperationAt =
        Date.now();

    return state.generation;
}

// ==========================================
// BEGIN INVENTORY REMOVAL
// ==========================================

export function beginInventoryRemoval(
    userId
) {

    const accountId =
        validateAccountId(userId);

    const state =
        getAccountState(accountId);

    if (state.removalOperation) {

        throw createOperationError(
            "INVENTORY_REMOVAL_IN_PROGRESS"
        );
    }

    // Invalidate downloads that started
    // before the removal operation.

    invalidateInventoryDownloads(
        accountId
    );

    const operation = Object.freeze({

        userId: accountId,

        generation: state.generation,

        token: Symbol("inventoryRemoval"),

        startedAt: Date.now()

    });

    state.removalOperation =
        operation;

    state.lastOperationAt =
        Date.now();

    return operation;
}

// ==========================================
// FINISH INVENTORY REMOVAL
// ==========================================

export function finishInventoryRemoval(
    operation
) {

    if (!operation) {

        return;
    }

    const state =
        accountOperations.get(
            operation.userId
        );

    if (!state) {

        return;
    }

    if (

        state.removalOperation?.token ===
            operation.token

    ) {

        state.removalOperation = null;

        state.lastOperationAt =
            Date.now();
    }
}

// ==========================================
// GET INVENTORY OPERATION STATUS
// ==========================================

export function getInventoryOperationStatus(
    userId
) {

    const state =
        getAccountState(userId);

    return {

        generation:
            state.generation,

        downloading:
            state.activeDownloads.size > 0,

        activeDownloads:
            state.activeDownloads.size,

        removing:
            Boolean(
                state.removalOperation
            ),

        lastOperationAt:
            state.lastOperationAt

    };
}

// ==========================================
// CHECK REMOVAL STATUS
// ==========================================

export function isInventoryRemovalInProgress(
    userId
) {

    return Boolean(

        getAccountState(userId)
            .removalOperation

    );
}
