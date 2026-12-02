import * as SQLite from "expo-sqlite";

import * as SecureStore from "expo-secure-store";

import * as Crypto from "expo-crypto";

import NetInfo from
    "@react-native-community/netinfo";

import {
    API_BASE_URL,
    getMedicines,
    getDashboardData,
    getOrders,
    getSuppliers,
    getTransactions,
    generateReport
} from "../api/api";

import {
    getSessionVersion,
    getStoredToken,
    getStoredUser,
    isValidLocalSession,
    isSessionClosing
} from "../services/sessionService";

import {
    getInventoryDatabase,
    getInventoryCacheInfo
} from "../database/inventoryCache";

import {
    getSessionUserId
} from "../services/sessionService";

import {
    getSyncPreferences
} from "../services/syncPreferencesService";

import {
    getInventoryOperationStatus
} from "../services/inventoryOperationService";

import {
    getInventoryVersion
} from "../services/inventoryEvents";

// ==========================================
// DIAGNOSTIC RESULT
// ==========================================

function createResult(name, success, details = null) {
    return {
        name,
        success: Boolean(success),
        details
    };
}

// ==========================================
// CHECK FUNCTION EXPORTS
// ==========================================

function checkFunctions(functions) {
    return Object.values(functions).every(
        value => typeof value === "function"
    );
}

// ==========================================
// SAFE DIAGNOSTIC EXECUTION
// ==========================================

async function runCheck(name, callback) {
    try {
        const result = await callback();

        return createResult(
            name,
            result?.success,
            result?.details || null
        );

    } catch {
        return createResult(
            name,
            false,
            "Diagnostic check failed."
        );
    }
}

// ==========================================
// RUN PROJECT DIAGNOSTICS
// ==========================================

export async function runProjectDiagnostics(user) {
    if (!__DEV__) {
        throw new Error(
            "Project diagnostics are available only in development."
        );
    }

    const startedAt = Date.now();

    const version = getSessionVersion();

    const userId = Number(
        getSessionUserId(user)
    );

    const validAccount =
        Number.isSafeInteger(userId) &&
        userId > 0;

    const results = [];

    // ======================================
    // API EXPORTS
    // ======================================

    results.push(
        await runCheck(
            "API exports",
            async () => ({
                success: checkFunctions({
                    getMedicines,
                    getDashboardData,
                    getOrders,
                    getSuppliers,
                    getTransactions,
                    generateReport
                })
            })
        )
    );

    // ======================================
    // API CONFIGURATION
    // ======================================

    results.push(
        await runCheck(
            "API configuration",
            async () => ({
                success:
                    typeof API_BASE_URL === "string" &&
                    /^https?:\/\//.test(API_BASE_URL) &&
                    API_BASE_URL.endsWith("/api"),

                details:
                    API_BASE_URL.startsWith("https://")
                        ? "HTTPS configured."
                        : "Development HTTP configuration."
            })
        )
    );

    // ======================================
    // SECURE STORE
    // ======================================

    results.push(
        await runCheck(
            "SecureStore availability",
            async () => ({
                success:
                    await SecureStore.isAvailableAsync()
            })
        )
    );

    // ======================================
    // CRYPTOGRAPHIC RANDOM GENERATOR
    // ======================================

    results.push(
        await runCheck(
            "Cryptographic random generator",
            async () => {
                const bytes =
                    await Crypto.getRandomBytesAsync(32);

                const success =
                    bytes instanceof Uint8Array &&
                    bytes.length === 32;

                bytes.fill(0);

                return { success };
            }
        )
    );

    // ======================================
    // SQLITE MODULE
    // ======================================

    results.push(
        await runCheck(
            "SQLite module",
            async () => ({
                success:
                    typeof SQLite.openDatabaseAsync ===
                    "function"
            })
        )
    );

    // ======================================
    // SQLITE DATABASE
    // ======================================

    results.push(
        await runCheck(
            "Inventory database",
            async () => {
                const database =
                    await getInventoryDatabase();

                const row =
                    await database.getFirstAsync(
                        "SELECT 1 AS healthy"
                    );

                return {
                    success: row?.healthy === 1
                };
            }
        )
    );

    // ======================================
    // NETWORK INFORMATION
    // ======================================

    results.push(
        await runCheck(
            "Network information",
            async () => {
                const network =
                    await NetInfo.fetch();

                return {
                    success:
                        typeof network?.type ===
                        "string",

                    details:
                        network.isConnected === true
                            ? "Network connected."
                            : "Network unavailable or unknown."
                };
            }
        )
    );

    // ======================================
    // LOCAL SESSION
    // ======================================

    results.push(
        await runCheck(
            "Local session",
            async () => {
                const [token, storedUser] =
                    await Promise.all([
                        getStoredToken(),
                        getStoredUser()
                    ]);

                return {
                    success:
                        validAccount &&
                        !isSessionClosing() &&
                        version === getSessionVersion() &&
                        Number(
                            getSessionUserId(storedUser)
                        ) === userId &&
                        isValidLocalSession(
                            token,
                            storedUser
                        )
                };
            }
        )
    );

    // ======================================
    // ACCOUNT-SPECIFIC CHECKS
    // ======================================

    if (
        validAccount &&
        !isSessionClosing() &&
        version === getSessionVersion()
    ) {
        results.push(
            await runCheck(
                "Encrypted inventory information",
                async () => {
                    const info =
                        await getInventoryCacheInfo(
                            userId
                        );

                    return {
                        success:
                            typeof info?.available ===
                                "boolean" &&
                            (
                                !info.available ||
                                info.encrypted === true
                            ),

                        details:
                            info?.available
                                ? "Encrypted cache reported available."
                                : "No readable cache reported."
                    };
                }
            )
        );

        results.push(
            await runCheck(
                "Synchronisation preferences",
                async () => {
                    const preferences =
                        await getSyncPreferences(
                            userId
                        );

                    return {
                        success:
                            typeof preferences?.automatic ===
                            "boolean"
                    };
                }
            )
        );

        results.push(
            await runCheck(
                "Inventory operation coordinator",
                async () => {
                    const operation =
                        getInventoryOperationStatus(
                            userId
                        );

                    return {
                        success:
                            Number.isSafeInteger(
                                operation?.generation
                            ) &&
                            typeof operation?.removing ===
                                "boolean"
                    };
                }
            )
        );

        results.push(
            await runCheck(
                "Inventory event service",
                async () => ({
                    success:
                        Number.isSafeInteger(
                            getInventoryVersion(userId)
                        )
                })
            )
        );
    }

    // ======================================
    // FINAL SESSION CHECK
    // ======================================

    if (
        version !== getSessionVersion() ||
        isSessionClosing()
    ) {
        return {
            success: false,
            cancelled: true,
            results: []
        };
    }

    // ======================================
    // DIAGNOSTIC SUMMARY
    // ======================================

    const passed = results.filter(
        result => result.success
    ).length;

    const failed =
        results.length - passed;

    return {
        success: failed === 0,

        cancelled: false,

        total: results.length,

        passed,

        failed,

        duration:
            Date.now() - startedAt,

        checkedAt:
            new Date().toISOString(),

        results
    };
}