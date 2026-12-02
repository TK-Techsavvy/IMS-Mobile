import * as SecureStore from "expo-secure-store";

import {
    getSessionUserId
} from "./sessionService";

export const TIMEOUT_OPTIONS = [
    5,
    10,
    15,
    30,
    60
];

export const DEFAULT_TIMEOUT = 30;

export const WARNING_SECONDS = 60;

function getStorageKey(user, suffix) {
    const id = getSessionUserId(user);

    if (!id) {
        throw new Error("Invalid account.");
    }

    return `ims_inactivity_${id}_${suffix}`;
}

export function validateTimeout(value) {
    const timeout = Number(value);

    return TIMEOUT_OPTIONS.includes(timeout)
        ? timeout
        : DEFAULT_TIMEOUT;
}

export async function getInactivityTimeout(user) {
    const value = await SecureStore.getItemAsync(
        getStorageKey(user, "timeout")
    );

    return validateTimeout(
        value ?? DEFAULT_TIMEOUT
    );
}

export async function saveInactivityTimeout(
    user,
    value
) {
    const timeout = Number(value);

    if (!TIMEOUT_OPTIONS.includes(timeout)) {
        throw new Error("Invalid session timeout.");
    }

    await SecureStore.setItemAsync(
        getStorageKey(user, "timeout"),
        String(timeout)
    );

    return timeout;
}

export async function getLastActivity(user) {
    const stored = await SecureStore.getItemAsync(
        getStorageKey(user, "activity")
    );

    const value = Number(stored);

    if (
        !Number.isFinite(value) ||
        value <= 0 ||
        value > Date.now()
    ) {
        return null;
    }

    return value;
}

export async function saveLastActivity(
    user,
    timestamp = Date.now()
) {
    if (
        !Number.isFinite(timestamp) ||
        timestamp <= 0
    ) {
        throw new Error("Invalid activity timestamp.");
    }

    await SecureStore.setItemAsync(
        getStorageKey(user, "activity"),
        String(timestamp)
    );
}

export async function clearLastActivity(user) {
    await SecureStore.deleteItemAsync(
        getStorageKey(user, "activity")
    );
}

export function getRemainingTime(
    lastActivity,
    timeout
) {
    if (!lastActivity) {
        return 0;
    }

    const deadline =
        lastActivity +
        validateTimeout(timeout) * 60000;

    return Math.max(
        0,
        deadline - Date.now()
    );
}

export function formatCountdown(milliseconds) {
    const seconds = Math.max(
        0,
        Math.ceil(milliseconds / 1000)
    );

    const minutes = String(
        Math.floor(seconds / 60)
    ).padStart(2, "0");

    const remainingSeconds = String(
        seconds % 60
    ).padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
}