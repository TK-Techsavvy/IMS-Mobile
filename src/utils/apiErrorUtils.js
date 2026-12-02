
import {
    getApiErrorMessage,
    isRetryableApiError,
    isAuthenticationError,
    isCancelledApiError
} from "../api/api";

// ==========================================
// ERROR PRESENTATION
// ==========================================

export function getApiErrorPresentation(
    error,
    t = null
) {
    const code =
        error?.code || "API_ERROR";

    const status =
        error?.status ?? null;

    let message =
        getApiErrorMessage(error);

    // Preserve useful validation feedback
    // returned by the existing backend.

    const preserveMessage = [
        "VALIDATION_ERROR",
        "CONFLICT",
        "LOGIN_FAILED"
    ].includes(code);

    if (
        typeof t === "function" &&
        !preserveMessage
    ) {
        const translated =
            t(code);

        if (
            typeof translated === "string" &&
            translated.trim() &&
            translated !== code
        ) {
            message = translated;
        }
    }

    const retryable =
        isRetryableApiError(error);

    const authenticationError =
        isAuthenticationError(error);

    const cancelled =
        isCancelledApiError(error);

    let icon =
        "alert-circle-outline";

    let severity = "error";

    switch (code) {
        case "NETWORK_ERROR":
            icon = "wifi-outline";
            severity = "warning";
            break;

        case "REQUEST_TIMEOUT":
            icon = "timer-outline";
            severity = "warning";
            break;

        case "REQUEST_CANCELLED":
            icon = "close-circle-outline";
            severity = "info";
            break;

        case "ACCESS_DENIED":
            icon = "lock-closed-outline";
            break;

        case "SESSION_EXPIRED":
        case "SESSION_CHANGED":
            icon = "shield-outline";
            severity = "warning";
            break;

        case "NOT_FOUND":
            icon = "search-outline";
            severity = "info";
            break;

        case "RATE_LIMITED":
            icon = "hourglass-outline";
            severity = "warning";
            break;

        case "SERVER_ERROR":
            icon = "server-outline";
            break;

        case "INCORRECT_PASSWORD":
            icon = "key-outline";
            severity = "warning";
            break;

        default:
            break;
    }

    return {
        code,

        status,

        message,

        icon,

        severity,

        retryable,

        authenticationError,

        cancelled,

        showRetry:
            retryable &&
            !authenticationError &&
            !cancelled
    };
}

// ==========================================
// TRANSLATED ERROR MESSAGE
// ==========================================

export function getTranslatedApiError(
    error,
    t
) {
    return getApiErrorPresentation(
        error,
        t
    ).message;
}

// ==========================================
// CHECK CONNECTION ERROR
// ==========================================

export function isConnectionApiError(error) {
    return [
        "NETWORK_ERROR",
        "REQUEST_TIMEOUT"
    ].includes(error?.code);
}

// ==========================================
// CHECK PERMISSION ERROR
// ==========================================

export function isPermissionApiError(error) {
    return (
        error?.status === 403 ||
        error?.code === "ACCESS_DENIED"
    );
}

// ==========================================
// CHECK RECORD NOT FOUND
// ==========================================

export function isNotFoundApiError(error) {
    return (
        error?.status === 404 ||
        error?.code === "NOT_FOUND"
    );
}

// ==========================================
// CHECK PASSWORD VERIFICATION FAILURE
// ==========================================

export function isIncorrectPasswordError(
    error
) {
    return (
        error?.code ===
            "INCORRECT_PASSWORD"
    );
}
