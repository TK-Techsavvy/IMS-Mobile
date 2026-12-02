
import NetInfo from "@react-native-community/netinfo";

import { API_BASE_URL } from "../api/api";

// ==========================================
// CONNECTION CONFIGURATION
// ==========================================

export const CONNECTION_STATUS = Object.freeze({
    CHECKING: "checking",
    ONLINE: "online",
    OFFLINE: "offline",
    SERVER_UNAVAILABLE: "server_unavailable"
});

export const HEALTH_CHECK_INTERVAL = 30000;

export const HEALTH_CHECK_TIMEOUT = 8000;

export const HEALTH_CHECK_URL =
    `${API_BASE_URL.replace(/\/+$/, "")}/health`;

// ==========================================
// NETWORK INFORMATION
// ==========================================

export async function getNetworkInformation() {
    const state = await NetInfo.fetch();

    return {
        type: state.type,
        isConnected: state.isConnected,
        isInternetReachable:
            state.isInternetReachable,
        details: state.details
    };
}

// ==========================================
// NETWORK EVENT LISTENER
// ==========================================

export function subscribeToNetworkChanges(
    listener
) {
    return NetInfo.addEventListener(state => {
        listener({
            type: state.type,

            isConnected:
                state.isConnected,

            isInternetReachable:
                state.isInternetReachable,

            details:
                state.details
        });
    });
}

// ==========================================
// BACKEND HEALTH CHECK
// ==========================================

export async function checkBackendHealth() {
    const controller = new AbortController();

    const startedAt = Date.now();

    const timeout = setTimeout(() => {
        controller.abort();
    }, HEALTH_CHECK_TIMEOUT);

    try {
        const response = await fetch(
            HEALTH_CHECK_URL,
            {
                method: "GET",

                headers: {
                    Accept: "application/json",
                    "Cache-Control": "no-cache"
                },

                signal: controller.signal
            }
        );

        const responseTime =
            Date.now() - startedAt;

        let data = null;

        try {
            data = await response.json();
        } catch {
            data = null;
        }

        const available =
            response.ok &&
            data?.success === true &&
            data?.status === "healthy";

        return {
            available,

            responseTime,

            statusCode: response.status,

            reason: available
                ? null
                : response.ok
                    ? "invalidHealthResponse"
                    : "serverError",

            checkedAt:
                new Date().toISOString()
        };

    } catch (error) {
        return {
            available: false,

            responseTime: null,

            statusCode: null,

            reason:
                error?.name === "AbortError"
                    ? "connectionTimeout"
                    : "connectionFailed",

            checkedAt:
                new Date().toISOString()
        };

    } finally {
        clearTimeout(timeout);
    }
}

// ==========================================
// COMPLETE CONNECTION CHECK
// ==========================================

export async function checkConnection() {
    const network =
        await getNetworkInformation();

    if (network.isConnected === false) {
        return {
            status:
                CONNECTION_STATUS.OFFLINE,

            network,

            backendAvailable: false,

            responseTime: null,

            statusCode: null,

            reason: "noNetworkConnection",

            checkedAt:
                new Date().toISOString()
        };
    }

    const health =
        await checkBackendHealth();

    return {
        status: health.available
            ? CONNECTION_STATUS.ONLINE
            : CONNECTION_STATUS.SERVER_UNAVAILABLE,

        network,

        backendAvailable:
            health.available,

        responseTime:
            health.responseTime,

        statusCode:
            health.statusCode,

        reason:
            health.reason,

        checkedAt:
            health.checkedAt
    };
}
