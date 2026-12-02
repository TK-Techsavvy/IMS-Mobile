
import { apiRequest } from "../api/api";

export const getAccountId = (user) => {
    const id = Number(
        user?.userId ??
        user?.user_id ??
        user?.id
    );

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error(
            "Unable to identify your account. Please sign in again."
        );
    }

    return id;
};

export const getAccountName = (user) => {
    const firstName =
        user?.firstName || user?.first_name || "";

    const lastName =
        user?.lastName || user?.last_name || "";

    return `${firstName} ${lastName}`.trim() ||
        user?.name ||
        "User";
};

export const getAccountInitials = (user) => {
    return getAccountName(user)
        .split(/\s+/)
        .slice(0, 2)
        .map((name) => name.charAt(0))
        .join("")
        .toUpperCase();
};

export const getAccountSettings = async (user) => {
    const id = getAccountId(user);

    const response = await apiRequest(
        `/settings/${id}`
    );

    if (!response?.success || !response.settings) {
        throw new Error(
            "Unable to retrieve account settings."
        );
    }

    return response.settings;
};

export const saveAccountSettings = async (
    user,
    settings
) => {
    const id = getAccountId(user);

    const payload = {
        theme: settings.theme,
        language: settings.language,
        timezone: settings.timezone,
        date_format: settings.date_format,
        email_notifications:
            settings.email_notifications,
        push_notifications:
            settings.push_notifications,
        session_timeout:
            settings.session_timeout
    };

    const response = await apiRequest(
        `/settings/${id}`,
        {
            method: "PUT",
            body: JSON.stringify(payload)
        }
    );

    if (!response?.success) {
        throw new Error(
            "Unable to save account settings."
        );
    }

    return response.settings || payload;
};

export const validatePassword = (
    currentPassword,
    newPassword,
    confirmPassword
) => {
    if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword
    ) {
        return "Complete all password fields.";
    }

    if (newPassword.length < 12) {
        return "Use at least 12 characters.";
    }

    if (newPassword !== confirmPassword) {
        return "The new passwords do not match.";
    }

    if (currentPassword === newPassword) {
        return "Choose a different password.";
    }

    if (newPassword !== newPassword.trim()) {
        return "Remove spaces at the beginning or end.";
    }

    if (newPassword.length > 72) {
        return "Choose a password of 72 characters or fewer.";
    }

    if (
        typeof TextEncoder !== "undefined" &&
        new TextEncoder().encode(newPassword).length > 72
    ) {
        return "Your password exceeds the bcrypt byte limit.";
    }

    return "";
};

export const changeAccountPassword = async (
    user,
    currentPassword,
    newPassword
) => {
    const id = getAccountId(user);

    const response = await apiRequest(
        `/users/${id}/password`,
        {
            method: "PUT",
            body: JSON.stringify({
                current_password: currentPassword,
                new_password: newPassword
            })
        }
    );

    if (!response?.success) {
        throw new Error(
            response?.error ||
            "Unable to change password."
        );
    }

    return response;
};
