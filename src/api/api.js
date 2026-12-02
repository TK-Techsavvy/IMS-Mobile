import {
    saveSession,
    getStoredToken,
    getStoredUser,
    clearSession,
    invalidateSession,
    isTokenExpired,
    getSessionVersion,
    isSessionClosing
} from "../services/sessionService";

// ==========================================
// API CONFIGURATION
// ==========================================

export const API_BASE_URL =
    "https://medstockproject.onrender.com/api";

// Standard request timeout: 60 seconds
export const REQUEST_TIMEOUT = 60000;

// Report generation timeout: 120 seconds
export const REPORT_REQUEST_TIMEOUT = 120000;

// Login timeout: 90 seconds
// Allows time for Render server cold starts
export const LOGIN_REQUEST_TIMEOUT = 90000;

// ==========================================
// API ERROR CLASS
// ==========================================

export class ApiError extends Error {
    constructor(
        message,
        status = null,
        code = "API_ERROR",
        details = null
    ) {
        super(message);

        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

// ==========================================
// ERROR CODES
// ==========================================

export const API_ERROR_CODES = Object.freeze({
    NETWORK_ERROR: "NETWORK_ERROR",

    REQUEST_TIMEOUT: "REQUEST_TIMEOUT",

    REQUEST_CANCELLED: "REQUEST_CANCELLED",

    SESSION_EXPIRED: "SESSION_EXPIRED",

    SESSION_CHANGED: "SESSION_CHANGED",

    ACCESS_DENIED: "ACCESS_DENIED",

    NOT_FOUND: "NOT_FOUND",

    INVALID_RESPONSE: "INVALID_RESPONSE",

    INVALID_REQUEST: "INVALID_REQUEST",

    SERVER_ERROR: "SERVER_ERROR",

    RATE_LIMITED: "RATE_LIMITED",

    VALIDATION_ERROR: "VALIDATION_ERROR",

    CONFLICT: "CONFLICT",

    INCORRECT_PASSWORD: "INCORRECT_PASSWORD",

    LOGIN_FAILED: "LOGIN_FAILED"
});

// ==========================================
// SAFE RESPONSE MESSAGE
// ==========================================

function getResponseMessage(
    data,
    fallback
) {
    const message =
        data?.message ||
        data?.error;

    if (
        typeof message !== "string" ||
        !message.trim()
    ) {
        return fallback;
    }

    return message.trim().slice(0, 300);
}

// ==========================================
// VALIDATE ENDPOINT
// ==========================================

function validateEndpoint(endpoint) {
    if (
        typeof endpoint !== "string" ||
        !endpoint.startsWith("/") ||
        endpoint.startsWith("//") ||
        endpoint.includes("\\")
    ) {
        throw new ApiError(
            "Invalid API endpoint.",
            null,
            "INVALID_REQUEST"
        );
    }
}

// ==========================================
// SESSION VERSION VALIDATION
// ==========================================

function verifySessionVersion(version) {
    if (
        isSessionClosing() ||
        version !== getSessionVersion()
    ) {
        throw new ApiError(
            "Your session has changed. Please sign in again.",
            401,
            "SESSION_CHANGED"
        );
    }
}

// ==========================================
// REQUEST TIMEOUT VALIDATION
// ==========================================

function normaliseTimeout(timeout) {
    const value = Number(timeout);

    if (
        !Number.isFinite(value) ||
        value <= 0
    ) {
        return REQUEST_TIMEOUT;
    }

    return Math.min(
        120000,
        Math.max(1000, value)
    );
}

// ==========================================
// NETWORK REQUEST
// ==========================================

async function fetchWithTimeout(
    url,
    options = {}
) {
    const {
        timeout = REQUEST_TIMEOUT,
        signal: externalSignal,
        ...requestOptions
    } = options;

    const controller =
        new AbortController();

    let timedOut = false;

    let externallyCancelled = false;

    const cancelRequest = () => {
        externallyCancelled = true;

        controller.abort();
    };

    if (externalSignal?.aborted) {
        throw new ApiError(
            "The request was cancelled.",
            null,
            "REQUEST_CANCELLED"
        );
    }

    externalSignal?.addEventListener(
        "abort",
        cancelRequest
    );

    const timeoutId = setTimeout(
        () => {
            timedOut = true;

            controller.abort();
        },
        normaliseTimeout(timeout)
    );

    try {
        const response = await fetch(
            url,
            {
                ...requestOptions,

                signal: controller.signal
            }
        );

        const text =
            await response.text();

        let data = null;

        let validJson = false;

        if (text.trim()) {
            try {
                data = JSON.parse(text);

                validJson = true;

            } catch {
                validJson = false;
            }
        }

        return {
            response,

            data,

            validJson,

            emptyResponse: !text.trim()
        };

    } catch (error) {
        if (externallyCancelled) {
            throw new ApiError(
                "The request was cancelled.",
                null,
                "REQUEST_CANCELLED"
            );
        }

        if (timedOut) {
            throw new ApiError(
                "The server took too long to respond. Please try again.",
                null,
                "REQUEST_TIMEOUT"
            );
        }

        if (
            error?.name === "AbortError"
        ) {
            throw new ApiError(
                "The request was cancelled.",
                null,
                "REQUEST_CANCELLED"
            );
        }

        throw new ApiError(
            "Cannot connect to the IMS server. Check your network connection and backend.",
            null,
            "NETWORK_ERROR"
        );

    } finally {
        clearTimeout(timeoutId);

        externalSignal?.removeEventListener(
            "abort",
            cancelRequest
        );
    }
}

// ==========================================
// CLASSIFY TEMPORARY API ERRORS
// ==========================================

export function isRetryableApiError(error) {
    const status = Number(
        error?.status
    );

    return (
        error?.code === "NETWORK_ERROR" ||

        error?.code === "REQUEST_TIMEOUT" ||

        (
            status >= 500 &&
            status <= 599
        )
    );
}

// ==========================================
// CLASSIFY AUTHENTICATION ERRORS
// ==========================================

export function isAuthenticationError(error) {
    return [
        "SESSION_EXPIRED",
        "SESSION_CHANGED"
    ].includes(error?.code);
}

// ==========================================
// CLASSIFY CANCELLED REQUESTS
// ==========================================

export function isCancelledApiError(error) {
    return (
        error?.code === "REQUEST_CANCELLED" ||

        error?.code === "SESSION_CHANGED" ||

        error?.code === "SESSION_EXPIRED"
    );
}

// ==========================================
// USER-FRIENDLY ERROR MESSAGE
// ==========================================

export function getApiErrorMessage(
    error,
    fallback = "Unable to complete the request."
) {
    switch (error?.code) {
        case "NETWORK_ERROR":
            return (
                "Cannot connect to the IMS server. " +
                "Check your connection and try again."
            );

        case "REQUEST_TIMEOUT":
            return (
                "The server took too long to respond. " +
                "Please try again."
            );

        case "REQUEST_CANCELLED":
            return "The request was cancelled.";

        case "SESSION_EXPIRED":
            return (
                "Your session has expired. " +
                "Please sign in again."
            );

        case "SESSION_CHANGED":
            return "Your session has changed.";

        case "ACCESS_DENIED":
            return (
                "You do not have permission " +
                "to perform this action."
            );

        case "NOT_FOUND":
            return (
                "The requested record could not be found."
            );

        case "RATE_LIMITED":
            return (
                "Too many requests. " +
                "Please wait before trying again."
            );

        case "INCORRECT_PASSWORD":
            return "Current password is incorrect.";

        case "INVALID_RESPONSE":
            return (
                "The server returned an invalid response."
            );

        case "SERVER_ERROR":
            return (
                "The IMS server encountered a problem. " +
                "Please try again later."
            );

        default:
            return (
                typeof error?.message === "string" &&
                error.message.trim()
            )
                ? error.message
                : fallback;
    }
}

// ==========================================
// PASSWORD VERIFICATION FAILURE
// ==========================================

function isIncorrectPasswordResponse(
    endpoint,
    method,
    data
) {
    const passwordEndpoint =
        /^\/users\/[^/?]+\/password$/.test(
            endpoint
        );

    if (
        !passwordEndpoint ||
        method !== "PUT"
    ) {
        return false;
    }

    const message = String(
        data?.error ||
        data?.message ||
        ""
    )
        .trim()
        .toLowerCase()
        .replace(/\.$/, "");

    return (
        data?.code === "INCORRECT_PASSWORD" ||

        message ===
            "current password is incorrect"
    );
}

// ==========================================
// HTTP ERROR CLASSIFICATION
// ==========================================

function createHttpError(
    response,
    data
) {
    const status = response.status;

    switch (status) {
        case 400:
        case 422:
            return new ApiError(
                getResponseMessage(
                    data,
                    "Please check the submitted information."
                ),
                status,
                "VALIDATION_ERROR"
            );

        case 401:
            return new ApiError(
                "Authentication failed.",
                status,
                "SESSION_EXPIRED"
            );

        case 403:
            return new ApiError(
                "You do not have permission to perform this action.",
                status,
                "ACCESS_DENIED"
            );

        case 404:
            return new ApiError(
                getResponseMessage(
                    data,
                    "The requested record was not found."
                ),
                status,
                "NOT_FOUND"
            );

        case 408:
            return new ApiError(
                "The server took too long to respond.",
                status,
                "REQUEST_TIMEOUT"
            );

        case 409:
            return new ApiError(
                getResponseMessage(
                    data,
                    "The request conflicts with existing information."
                ),
                status,
                "CONFLICT"
            );

        case 429:
            return new ApiError(
                "Too many requests. Please try again later.",
                status,
                "RATE_LIMITED"
            );

        default:
            if (
                status >= 500 &&
                status <= 599
            ) {
                return new ApiError(
                    "The IMS server encountered a problem. Please try again later.",
                    status,
                    "SERVER_ERROR"
                );
            }

            return new ApiError(
                getResponseMessage(
                    data,
                    `Server request failed (${status}).`
                ),
                status,
                "API_ERROR"
            );
    }
}

// ==========================================
// LOGIN
// ==========================================

export const loginUser = async (
    email,
    password
) => {
    if (
        typeof email !== "string" ||
        !email.trim() ||
        typeof password !== "string" ||
        !password
    ) {
        throw new ApiError(
            "Email and password are required.",
            400,
            "INVALID_LOGIN_INPUT"
        );
    }

    const {
        response,
        data,
        validJson
    } = await fetchWithTimeout(
        `${API_BASE_URL}/auth/login`,
        {
            method: "POST",

            timeout: LOGIN_REQUEST_TIMEOUT,

            headers: {
                Accept: "application/json",

                "Content-Type":
                    "application/json"
            },

            body: JSON.stringify({
                email: email.trim(),
                password
            })
        }
    );

    if (!response.ok) {
        if (
            response.status === 401
        ) {
            throw new ApiError(
                getResponseMessage(
                    data,
                    "Incorrect email or password."
                ),
                response.status,
                "LOGIN_FAILED"
            );
        }

        throw createHttpError(
            response,
            data
        );
    }

    if (
        !validJson ||
        !data ||
        data.success === false ||
        typeof data.token !== "string" ||
        !data.token ||
        !data.user ||
        typeof data.user !== "object"
    ) {
        throw new ApiError(
            "Invalid login response.",
            response.status,
            "INVALID_LOGIN_RESPONSE"
        );
    }

    try {
        await saveSession(
            data.token,
            data.user
        );

    } catch {
        throw new ApiError(
            "Unable to securely save your session. Please try again.",
            null,
            "SESSION_STORAGE_FAILED"
        );
    }

    return data;
};

// ==========================================
// SESSION MANAGEMENT
// ==========================================

export const getSavedToken = async () =>
    getStoredToken();

export const getSavedUser = async () =>
    getStoredUser();

export const logoutUser = async () =>
    clearSession("logout");

// ==========================================
// AUTHENTICATED API REQUEST
// ==========================================

export const apiRequest = async (
    endpoint,
    options = {}
) => {
    validateEndpoint(endpoint);

    const version =
        getSessionVersion();

    verifySessionVersion(version);

    let token;

    try {
        token =
            await getSavedToken();

    } catch {
        verifySessionVersion(version);

        throw new ApiError(
            "Unable to access your saved session.",
            null,
            "SESSION_STORAGE_FAILED"
        );
    }

    verifySessionVersion(version);

    if (
        !token ||
        isTokenExpired(token)
    ) {
        await invalidateSession(
            "expired",
            version
        ).catch(() => {});

        throw new ApiError(
            "Your session has expired. Please sign in again.",
            401,
            "SESSION_EXPIRED"
        );
    }

    const method = String(
        options.method || "GET"
    ).toUpperCase();

    const headers = new Headers(
        options.headers || {}
    );

    headers.set(
        "Accept",
        "application/json"
    );

    if (!headers.has("Content-Type")) {
        headers.set(
            "Content-Type",
            "application/json"
        );
    }

    headers.set(
        "Authorization",
        `Bearer ${token}`
    );

    let result;

    // ======================================
    // SEND AUTHENTICATED REQUEST
    // ======================================

    try {
        result = await fetchWithTimeout(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,

                method,

                headers
            }
        );

    } catch (error) {
        // A failed request from an old session
        // must not affect the current session.

        verifySessionVersion(version);

        throw error;
    }

    verifySessionVersion(version);

    const {
        response,
        data,
        validJson
    } = result;

    // ======================================
    // AUTHENTICATION FAILURE
    // ======================================

    if (response.status === 401) {
        // The existing password-change route
        // uses HTTP 401 for incorrect passwords.
        // This must not terminate the session.

        if (
            isIncorrectPasswordResponse(
                endpoint,
                method,
                data
            )
        ) {
            throw new ApiError(
                "Current password is incorrect.",
                401,
                "INCORRECT_PASSWORD"
            );
        }

        await invalidateSession(
            "invalid",
            version
        ).catch(() => {});

        throw new ApiError(
            "Your session has expired. Please sign in again.",
            401,
            "SESSION_EXPIRED"
        );
    }

    // ======================================
    // HTTP ERROR RESPONSE
    // ======================================

    if (!response.ok) {
        throw createHttpError(
            response,
            data
        );
    }

    // ======================================
    // EMPTY SUCCESSFUL RESPONSE
    // ======================================

    if (
        response.status === 204 ||
        response.status === 205
    ) {
        return null;
    }

    // ======================================
    // VALIDATE JSON RESPONSE
    // ======================================

    if (
        !validJson ||
        data === null
    ) {
        throw new ApiError(
            "The server returned an invalid response.",
            response.status,
            "INVALID_RESPONSE"
        );
    }

    // ======================================
    // APPLICATION-LEVEL FAILURE
    // ======================================

    if (
        typeof data === "object" &&
        !Array.isArray(data) &&
        data.success === false
    ) {
        throw new ApiError(
            getResponseMessage(
                data,
                "Unable to complete the request."
            ),
            response.status,
            "API_ERROR"
        );
    }

    return data;
};

// ==========================================
// VALIDATE ARRAY RESPONSE
// ==========================================

function requireArray(
    data,
    message,
    code = "INVALID_RESPONSE"
) {
    if (!Array.isArray(data)) {
        throw new ApiError(
            message,
            null,
            code
        );
    }

    return data;
}

// ==========================================
// MEDICINES
// ==========================================

export const getMedicines = async () => {
    const data =
        await apiRequest("/medicine");

    return requireArray(
        data,
        "Invalid medicine inventory response.",
        "INVALID_MEDICINE_RESPONSE"
    );
};

export const getCategories = async () =>
    apiRequest(
        "/medicine/lookup/categories"
    );

export const getMedicineSuppliers =
    async () =>
        apiRequest(
            "/medicine/lookup/suppliers"
        );

export const getMedicinesRequiringAction =
    async () =>
        apiRequest(
            "/medicine/requires-action"
        );

export const getMedicineStock =
    async medicineId =>
        apiRequest(
            `/medicine/${encodeURIComponent(
                medicineId
            )}/stock`
        );

// ==========================================
// SUPPLIERS
// ==========================================

export const getSuppliers = async () =>
    apiRequest("/suppliers");

export const getSupplierById =
    async supplierId =>
        apiRequest(
            `/suppliers/${encodeURIComponent(
                supplierId
            )}`
        );

export const getSupplierMedicines =
    async supplierId =>
        apiRequest(
            `/medicine?supplier=${encodeURIComponent(
                supplierId
            )}`
        );

// ==========================================
// PURCHASE ORDERS
// ==========================================

export const getOrders = async () =>
    apiRequest("/orders");

export const getOrderById =
    async orderId =>
        apiRequest(
            `/orders/${encodeURIComponent(
                orderId
            )}`
        );

// ==========================================
// TRANSACTIONS
// ==========================================

export const getTransactions =
    async () =>
        apiRequest("/transactions");

export const getTransactionById =
    async transactionId =>
        apiRequest(
            `/transactions/${encodeURIComponent(
                transactionId
            )}`
        );

// ==========================================
// REPORTS
// ==========================================

export const getSavedReports =
    async () =>
        apiRequest("/reports");

export const getSavedReportById =
    async reportId =>
        apiRequest(
            `/reports/${encodeURIComponent(
                reportId
            )}`
        );

export const generateReport = async (
    reportType,
    startDate,
    endDate
) => {
    const response =
        await apiRequest(
            "/reports",
            {
                method: "POST",

                timeout:
                    REPORT_REQUEST_TIMEOUT,

                body: JSON.stringify({
                    reportType,
                    startDate,
                    endDate
                })
            }
        );

    if (
        !response?.success ||
        !response?.analysis
    ) {
        throw new ApiError(
            response?.message ||
            "Unable to generate report.",
            null,
            "REPORT_GENERATION_FAILED"
        );
    }

    return response.analysis;
};

// ==========================================
// DASHBOARD HELPERS
// ==========================================

function getMedicineQuantity(medicine) {
    const quantity = Number(
        medicine?.current_quantity ??
        medicine?.current_stock ??
        medicine?.stock_quantity ??
        medicine?.quantity ??
        0
    );

    return Number.isFinite(quantity)
        ? quantity
        : 0;
}

// ==========================================
// VALIDATE CALENDAR DATE
// ==========================================

function getDateKey(value) {
    if (!value) {
        return null;
    }

    const text = String(value);

    const match =
        /^(\d{4}-\d{2}-\d{2})/.exec(text);

    if (!match) {
        return null;
    }

    const date = new Date(
        `${match[1]}T00:00:00Z`
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !==
            match[1]
    ) {
        return null;
    }

    return match[1];
}

// ==========================================
// LOCAL DATE KEY
// ==========================================

function localDateKey(date) {
    const year =
        date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ==========================================
// DASHBOARD DATA
// ==========================================

export const getDashboardData =
    async () => {
        const medicines =
            await getMedicines();

        const today =
            new Date();

        const warningDate =
            new Date(today);

        warningDate.setDate(
            warningDate.getDate() + 30
        );

        const todayKey =
            localDateKey(today);

        const warningKey =
            localDateKey(warningDate);

        let totalStock = 0;

        const critical = [];

        const lowStock = [];

        const normal = [];

        const expiringSoon = [];

        const expired = [];

        for (const medicine of medicines) {
            const quantity =
                getMedicineQuantity(medicine);

            totalStock += quantity;

            // CRITICAL: 50 OR BELOW
            // LOW: 51 TO 100
            // NORMAL: 101 OR ABOVE

            if (quantity <= 50) {
                critical.push(medicine);

            } else if (quantity <= 100) {
                lowStock.push(medicine);

            } else {
                normal.push(medicine);
            }

            const expiry =
                getDateKey(
                    medicine.expiry_date
                );

            if (!expiry) {
                continue;
            }

            if (expiry < todayKey) {
                expired.push(medicine);

            } else if (
                expiry <= warningKey
            ) {
                expiringSoon.push(medicine);
            }
        }

        return {
            medicines,

            totalMedicines:
                medicines.length,

            totalStock,

            critical:
                critical.length,

            lowStock:
                lowStock.length,

            normal:
                normal.length,

            expiringSoon:
                expiringSoon.length,

            expired:
                expired.length,

            criticalMedicines:
                critical,

            lowStockMedicines:
                lowStock,

            normalMedicines:
                normal,

            expiringMedicines:
                expiringSoon,

            expiredMedicines:
                expired
        };
    };
