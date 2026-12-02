
export const LIGHT_COLORS = Object.freeze({
    primary: "#063B70",
    blue: "#0876C9",
    background: "#F3F6FC",
    white: "#FFFFFF",
    black: "#000000",

    surface: "#FFFFFF",
    surfaceSecondary: "#F8FAFC",
    surfaceElevated: "#FFFFFF",

    text: "#172B4D",
    muted: "#64748B",
    border: "#E2E8F0",
    divider: "#E2E8F0",

    green: "#059669",
    greenLight: "#D1FAE5",

    orange: "#B45309",
    orangeLight: "#FEF3C7",

    red: "#DC2626",
    redLight: "#FEE2E2",

    blueLight: "#E0ECFA",

    purple: "#7C3AED",
    purpleLight: "#EDE9FE",

    cyan: "#0891B2",
    cyanLight: "#CFFAFE",

    gray: "#64748B",
    grayLight: "#F1F5F9",

    headerText: "#FFFFFF",
    headerMuted: "#DCEBFA",

    input: "#F8FAFC",
    placeholder: "#64748B",

    button: "#0876C9",
    buttonText: "#FFFFFF",

    disabled: "#CBD5E1",
    disabledText: "#475569",

    overlay: "#00000075",
    shadow: "#172B4D",

    statusBar: "light-content"
});

export const DARK_COLORS = Object.freeze({
    primary: "#0F172A",
    blue: "#60A5FA",
    background: "#111827",
    white: "#FFFFFF",
    black: "#000000",

    surface: "#1E293B",
    surfaceSecondary: "#172033",
    surfaceElevated: "#334155",

    text: "#F1F5F9",
    muted: "#94A3B8",
    border: "#334155",
    divider: "#334155",

    green: "#34D399",
    greenLight: "#064E3B",

    orange: "#FBBF24",
    orangeLight: "#451A03",

    red: "#F87171",
    redLight: "#450A0A",

    blueLight: "#1E3A5F",

    purple: "#C4B5FD",
    purpleLight: "#3B0764",

    cyan: "#67E8F9",
    cyanLight: "#164E63",

    gray: "#94A3B8",
    grayLight: "#334155",

    headerText: "#FFFFFF",
    headerMuted: "#CBD5E1",

    input: "#0F172A",
    placeholder: "#94A3B8",

    button: "#60A5FA",
    buttonText: "#0F172A",

    disabled: "#334155",
    disabledText: "#94A3B8",

    overlay: "#000000A0",
    shadow: "#000000",

    statusBar: "light-content"
});

// Backward compatibility.
// Existing screens can still import COLORS.
// New screens should use usePreferences().
export const COLORS = LIGHT_COLORS;

// ==========================================
// STOCK STATUS
// ==========================================

export const getStockStatus = (
    quantity,
    colors = LIGHT_COLORS,
    t = null
) => {
    const stock = Number(quantity ?? 0);

    const translate = (key, fallback) =>
        typeof t === "function"
            ? t(key)
            : fallback;

    if (!Number.isFinite(stock)) {
        return {
            key: "unknown",
            label: translate("unknown", "Unknown"),
            color: colors.muted,
            background: colors.grayLight
        };
    }

    if (stock <= 50) {
        return {
            key: "critical",
            label: translate("critical", "Critical"),
            color: colors.red,
            background: colors.redLight
        };
    }

    if (stock <= 100) {
        return {
            key: "low",
            label: translate("low", "Low"),
            color: colors.orange,
            background: colors.orangeLight
        };
    }

    return {
        key: "normal",
        label: translate("normal", "Normal"),
        color: colors.green,
        background: colors.greenLight
    };
};

// ==========================================
// SEMANTIC STATUS COLOURS
// ==========================================

export function getStatusColors(
    type,
    colors = LIGHT_COLORS
) {
    switch (type) {
        case "success":
            return {
                color: colors.green,
                background: colors.greenLight
            };

        case "warning":
            return {
                color: colors.orange,
                background: colors.orangeLight
            };

        case "danger":
        case "error":
            return {
                color: colors.red,
                background: colors.redLight
            };

        case "info":
            return {
                color: colors.blue,
                background: colors.blueLight
            };

        case "purple":
            return {
                color: colors.purple,
                background: colors.purpleLight
            };

        default:
            return {
                color: colors.muted,
                background: colors.grayLight
            };
    }
}

// ==========================================
// LEGACY DATE FORMATTER
// ==========================================

export const formatDate = (
    value,
    pattern = "DD/MM/YYYY"
) => {
    if (!value) return "Not available";

    const date = String(value).slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return "Not available";
    }

    const [year, month, day] = date.split("-");

    return pattern
        .replace("YYYY", year)
        .replace("MM", month)
        .replace("DD", day);
};
