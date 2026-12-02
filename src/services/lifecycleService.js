import {
    getSessionVersion,
    isSessionClosing
} from "./sessionService";

// ==========================================
// LIFECYCLE CONFIGURATION
// ==========================================

export const LIFECYCLE_STATUS = Object.freeze({
    IDLE: "idle",
    BACKGROUND: "background",
    RECOVERING: "recovering",
    ACTIVE: "active",
    FAILED: "failed"
});

export const FOREGROUND_RECOVERY_INTERVAL = 5000;

let activeRecovery = null;

let recoveryGeneration = 0;

let lastRecoveryAt = null;

let lastRecoveryVersion = null;

// ==========================================
// VALIDATE RECOVERY
// ==========================================

function isRecoveryCurrent(version, generation) {
    return (
        !isSessionClosing() &&
        version === getSessionVersion() &&
        generation === recoveryGeneration
    );
}

// ==========================================
// INVALIDATE RECOVERY
// ==========================================

export function invalidateLifecycleRecovery() {
    recoveryGeneration += 1;
}

// ==========================================
// RECOVERY STATUS
// ==========================================

export function isLifecycleRecoveryRunning() {
    return activeRecovery !== null;
}

// ==========================================
// LAST RECOVERY INFORMATION
// ==========================================

export function getLastLifecycleRecovery() {
    return lastRecoveryAt;
}

// ==========================================
// RECOVER APPLICATION
// ==========================================

export async function recoverApplication({
    validateSession,
    validateInactivity,
    refreshConnection,
    force = false
} = {}) {
    const version = getSessionVersion();

    const generation = recoveryGeneration;

    if (isSessionClosing()) {
        return {
            success: false,
            cancelled: true
        };
    }

    if (
        typeof validateSession !== "function" ||
        typeof validateInactivity !== "function" ||
        typeof refreshConnection !== "function"
    ) {
        return {
            success: false,
            cancelled: false,
            error: "lifecycleConfigurationError"
        };
    }

    if (
        activeRecovery?.version === version &&
        activeRecovery?.generation === generation
    ) {
        return activeRecovery.promise;
    }

    if (
        !force &&
        lastRecoveryVersion === version &&
        lastRecoveryAt !== null &&
        Date.now() - lastRecoveryAt <
            FOREGROUND_RECOVERY_INTERVAL
    ) {
        return {
            success: true,
            skipped: true,
            checkedAt:
                new Date(lastRecoveryAt).toISOString()
        };
    }

    const isCurrent = () =>
        isRecoveryCurrent(version, generation);

    const cancelledResult = () => ({
        success: false,
        cancelled: true
    });

    const request = (async () => {
        try {
            // ==============================
            // VALIDATE SESSION
            // ==============================

            const sessionResult =
                await validateSession();

            if (!isCurrent()) {
                return cancelledResult();
            }

            if (
                sessionResult === false ||
                sessionResult?.valid === false ||
                sessionResult?.success === false
            ) {
                return {
                    success: false,
                    cancelled: false,
                    error: "sessionExpired"
                };
            }

            // ==============================
            // VALIDATE INACTIVITY
            // ==============================

            const inactivityResult =
                await validateInactivity();

            if (!isCurrent()) {
                return cancelledResult();
            }

            if (
                inactivityResult === false ||
                inactivityResult?.expired === true
            ) {
                return {
                    success: false,
                    cancelled: false,
                    error: "sessionExpired"
                };
            }

            // ==============================
            // REFRESH CONNECTION
            // ==============================

            const connection =
                await refreshConnection();

            if (!isCurrent()) {
                return cancelledResult();
            }

            lastRecoveryAt = Date.now();

            lastRecoveryVersion = version;

            return {
                success: true,
                cancelled: false,
                skipped: false,
                connection,
                checkedAt:
                    new Date(
                        lastRecoveryAt
                    ).toISOString()
            };

        } catch {
            if (!isCurrent()) {
                return cancelledResult();
            }

            return {
                success: false,
                cancelled: false,
                error: "lifecycleRecoveryFailed"
            };
        }
    })();

    activeRecovery = {
        version,
        generation,
        promise: request
    };

    try {
        return await request;

    } finally {
        if (
            activeRecovery?.promise === request
        ) {
            activeRecovery = null;
        }
    }
}

// ==========================================
// RESET LIFECYCLE INFORMATION
// ==========================================

export function resetLifecycleRecovery() {
    recoveryGeneration += 1;

    lastRecoveryAt = null;

    lastRecoveryVersion = null;
}