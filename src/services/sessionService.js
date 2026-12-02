
import * as SecureStore from "expo-secure-store";

import {
    jwtDecode
} from "jwt-decode";

import {
    registerStorageCleanup,
    retryPendingStorageCleanup,
    initialiseSecureStorage
} from "./secureStorageService";

// ==========================================
// STORAGE KEYS
// ==========================================

const TOKEN_KEY = "ims_token";

const USER_KEY = "ims_user";

const LOGOUT_KEY = "ims_session_disabled";

// ==========================================
// SESSION STATE
// ==========================================

const listeners = new Set();

let sessionVersion = 0;

let storageQueue = Promise.resolve();

let activeAccountId = null;

let sessionClosing = false;

// ==========================================
// SERIALISE SESSION OPERATIONS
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
// SESSION VERSION
// ==========================================

export function getSessionVersion() {

    return sessionVersion;
}

export function isSessionClosing() {

    return sessionClosing;
}

// ==========================================
// SESSION EVENTS
// ==========================================

export function subscribeToSessionEvents(
    listener
) {

    listeners.add(listener);

    return () => {

        listeners.delete(listener);

    };
}

function emitSessionEvent(event) {

    for (const listener of listeners) {

        try {

            listener(event);

        } catch {

            // Other listeners must still
            // receive the session event.

        }
    }
}

// ==========================================
// ACCOUNT ID
// ==========================================

export function getSessionUserId(user) {

    const id = Number(
        user?.userId ??
        user?.user_id ??
        user?.id
    );

    return (
        Number.isSafeInteger(id) &&
        id > 0
    )
        ? id
        : null;
}

// ==========================================
// DECODE JWT
// ==========================================

export function getTokenPayload(token) {

    if (
        typeof token !== "string" ||
        !token.trim()
    ) {

        return null;
    }

    try {

        return jwtDecode(token);

    } catch {

        return null;
    }
}

// ==========================================
// TOKEN EXPIRATION
// ==========================================

export function getTokenExpiration(token) {

    const payload =
        getTokenPayload(token);

    const expiration =
        Number(payload?.exp);

    if (
        !Number.isFinite(expiration) ||
        expiration <= 0
    ) {

        return null;
    }

    return expiration * 1000;
}

export function isTokenExpired(token) {

    const expiration =
        getTokenExpiration(token);

    return (
        expiration === null ||
        Date.now() >= expiration
    );
}

export function getRemainingSessionTime(
    token
) {

    const expiration =
        getTokenExpiration(token);

    if (!expiration) {

        return 0;
    }

    return Math.max(
        0,
        expiration - Date.now()
    );
}

// ==========================================
// VALIDATE LOCAL SESSION
// ==========================================

export function isValidLocalSession(
    token,
    user
) {

    const payload =
        getTokenPayload(token);

    if (
        !payload ||
        isTokenExpired(token)
    ) {

        return false;
    }

    const tokenUserId =
        getSessionUserId(payload);

    const savedUserId =
        getSessionUserId(user);

    if (
        !tokenUserId ||
        !savedUserId ||
        tokenUserId !== savedUserId
    ) {

        return false;
    }

    const status = String(
        user?.status ?? "active"
    )
        .trim()
        .toLowerCase();

    return status === "active";
}

// ==========================================
// PARSE STORED ACCOUNT
// ==========================================

function parseStoredUser(value) {

    if (!value) {

        return null;
    }

    try {

        return JSON.parse(value);

    } catch {

        return null;
    }
}

// ==========================================
// READ STORED TOKEN
// ==========================================

export async function getStoredToken() {

    await storageQueue;

    if (sessionClosing) {

        return null;
    }

    const disabled =
        await SecureStore.getItemAsync(
            LOGOUT_KEY
        );

    if (disabled === "true") {

        return null;
    }

    return SecureStore.getItemAsync(
        TOKEN_KEY
    );
}

// ==========================================
// READ STORED USER
// ==========================================

export async function getStoredUser() {

    await storageQueue;

    if (sessionClosing) {

        return null;
    }

    const disabled =
        await SecureStore.getItemAsync(
            LOGOUT_KEY
        );

    if (disabled === "true") {

        return null;
    }

    const storedUser =
        await SecureStore.getItemAsync(
            USER_KEY
        );

    return parseStoredUser(storedUser);
}

// ==========================================
// REMOVE SESSION CREDENTIALS
// ==========================================

async function removeCredentials() {

    await SecureStore.setItemAsync(
        LOGOUT_KEY,
        "true"
    );

    const results =
        await Promise.allSettled([

            SecureStore.deleteItemAsync(
                TOKEN_KEY
            ),

            SecureStore.deleteItemAsync(
                USER_KEY
            )

        ]);

    if (
        results.some(
            result =>
                result.status === "rejected"
        )
    ) {

        throw new Error(
            "Unable to completely remove saved credentials."
        );
    }
}

// ==========================================
// FIND ACCOUNT FOR STORAGE CLEANUP
// ==========================================

async function resolveCleanupAccount() {

    if (activeAccountId) {

        return activeAccountId;
    }

    const [storedUser, token] =
        await Promise.all([

            SecureStore.getItemAsync(
                USER_KEY
            ),

            SecureStore.getItemAsync(
                TOKEN_KEY
            )

        ]);

    const user =
        parseStoredUser(storedUser);

    return (

        getSessionUserId(user) ||

        getSessionUserId(
            getTokenPayload(token)
        ) ||

        null
    );
}

// ==========================================
// INTERNAL SECURE SESSION CLEANUP
// ==========================================

async function cleanSessionStorage(
    accountId
) {

    // Disable session restoration first.

    await SecureStore.setItemAsync(
        LOGOUT_KEY,
        "true"
    );

    // Register cleanup before deleting the
    // account information required for it.

    if (accountId) {

        await registerStorageCleanup(
            accountId
        );
    }

    // Attempt credential removal and
    // encrypted inventory cleanup.

    const results =
        await Promise.allSettled([

            removeCredentials(),

            retryPendingStorageCleanup()

        ]);

    const credentialResult = results[0];

    const storageResult = results[1];

    if (
        credentialResult.status ===
            "rejected" ||

        storageResult.status ===
            "rejected" ||

        !storageResult.value?.success
    ) {

        throw new Error(
            "secureStorageCleanupFailed"
        );
    }

    activeAccountId = null;

    return true;
}

// ==========================================
// SAVE AUTHENTICATED SESSION
// ==========================================

export async function saveSession(
    token,
    user
) {

    if (
        !isValidLocalSession(
            token,
            user
        )
    ) {

        throw new Error(
            "The server returned an invalid session."
        );
    }

    return queueStorage(async () => {

        sessionVersion += 1;

        sessionClosing = true;

        const nextAccountId =
            getSessionUserId(user);

        try {

            // Complete interrupted cleanup
            // before accepting a new session.

            const previousAccountId =
                await resolveCleanupAccount();

            if (previousAccountId) {

                await cleanSessionStorage(
                    previousAccountId
                );
            }

            await initialiseSecureStorage();

            await SecureStore.setItemAsync(
                LOGOUT_KEY,
                "true"
            );

            await SecureStore.setItemAsync(
                TOKEN_KEY,
                token
            );

            await SecureStore.setItemAsync(
                USER_KEY,
                JSON.stringify(user)
            );

            await SecureStore.deleteItemAsync(
                LOGOUT_KEY
            );

            activeAccountId =
                nextAccountId;

            sessionClosing = false;

            return {

                token,

                user,

                expiresAt:
                    getTokenExpiration(token)
            };

        } catch {

            activeAccountId = null;

            await removeCredentials()
                .catch(() => {});

            throw new Error(
                "Unable to securely save your session."
            );

        }
    });
}

// ==========================================
// RESTORE SAVED SESSION
// ==========================================

export async function restoreSession() {

    return queueStorage(async () => {

        const disabled =
            await SecureStore.getItemAsync(
                LOGOUT_KEY
            );

        if (disabled === "true") {

            sessionClosing = true;

            const accountId =
                await resolveCleanupAccount();

            await cleanSessionStorage(
                accountId
            );

            return null;
        }

        // Complete pending cleanup from a
        // previous interrupted logout.

        await initialiseSecureStorage();

        const [token, storedUser] =
            await Promise.all([

                SecureStore.getItemAsync(
                    TOKEN_KEY
                ),

                SecureStore.getItemAsync(
                    USER_KEY
                )

            ]);

        if (!token && !storedUser) {

            activeAccountId = null;

            sessionClosing = false;

            return null;
        }

        const user =
            parseStoredUser(storedUser);

        if (
            !isValidLocalSession(
                token,
                user
            )
        ) {

            sessionVersion += 1;

            sessionClosing = true;

            const accountId =

                getSessionUserId(user) ||

                getSessionUserId(
                    getTokenPayload(token)
                );

            try {

                await cleanSessionStorage(
                    accountId
                );

                return null;

            } finally {

                emitSessionEvent({

                    type: "SIGNED_OUT",

                    reason: "expired"

                });
            }
        }

        activeAccountId =
            getSessionUserId(user);

        sessionClosing = false;

        return {

            token,

            user,

            expiresAt:
                getTokenExpiration(token)
        };
    });
}

// ==========================================
// CLEAR SESSION SECURELY
// ==========================================

export async function clearSession(
    reason = "logout",
    expectedVersion = null
) {

    return queueStorage(async () => {

        // Ignore invalidation requests from
        // previous authenticated sessions.

        if (
            expectedVersion !== null &&
            expectedVersion !== sessionVersion
        ) {

            return false;
        }

        // Invalidate existing requests
        // before deleting cached inventory.

        sessionVersion += 1;

        sessionClosing = true;

        let cleanupFailed = false;

        try {

            const accountId =
                await resolveCleanupAccount();

            await cleanSessionStorage(
                accountId
            );

            return true;

        } catch (error) {

            cleanupFailed = true;

            throw error;

        } finally {

            activeAccountId = null;

            emitSessionEvent({

                type: "SIGNED_OUT",

                reason,

                cleanupFailed

            });
        }
    });
}

// ==========================================
// INVALIDATE SESSION
// ==========================================

export async function invalidateSession(
    reason = "expired",
    expectedVersion = null
) {

    return clearSession(
        reason,
        expectedVersion
    );
}
