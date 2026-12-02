import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import useDesignSystem from
    "../hooks/useDesignSystem";

import {
    getStockStatus
} from "../theme/colors";

// ==========================================
// STATUS CONFIGURATION
// ==========================================

const STATUS_CONFIGURATION = {
    normal: {
        semantic: "success",
        icon: "checkmark-circle-outline"
    },

    success: {
        semantic: "success",
        icon: "checkmark-circle-outline"
    },

    low: {
        semantic: "warning",
        icon: "warning-outline"
    },

    warning: {
        semantic: "warning",
        icon: "warning-outline"
    },

    critical: {
        semantic: "danger",
        icon: "alert-circle-outline"
    },

    danger: {
        semantic: "danger",
        icon: "alert-circle-outline"
    },

    error: {
        semantic: "danger",
        icon: "close-circle-outline"
    },

    expired: {
        semantic: "danger",
        icon: "calendar-outline"
    },

    pending: {
        semantic: "warning",
        icon: "time-outline"
    },

    syncing: {
        semantic: "info",
        icon: "sync-outline"
    },

    info: {
        semantic: "info",
        icon: "information-circle-outline"
    },

    offline: {
        semantic: "neutral",
        icon: "cloud-offline-outline"
    },

    unknown: {
        semantic: "neutral",
        icon: "help-circle-outline"
    }
};

// ==========================================
// DESIGN STATUS BADGE
// ==========================================

export default function DesignStatusBadge({
    status = "unknown",
    label,
    quantity,
    showIcon = true,
    style,
    testID
}) {
    const {
        colors,
        isDark,
        t,
        semantic
    } = useDesignSystem();

    const stockStatus =
        quantity !== undefined &&
        quantity !== null
            ? getStockStatus(
                quantity,
                colors,
                t
            )
            : null;

    const statusKey = String(
        stockStatus?.key ||
        status ||
        "unknown"
    ).toLowerCase();

    const configuration =
        STATUS_CONFIGURATION[statusKey] ||
        STATUS_CONFIGURATION.unknown;

    const palette =
        semantic[configuration.semantic];

    const lightForeground = {
        success: "#047857",
        warning: "#92400E",
        danger: "#B91C1C",
        info: "#1D4ED8",
        neutral: "#475569"
    };

    const foreground = isDark
        ? palette.foreground
        : lightForeground[
            configuration.semantic
        ];

    const displayLabel =
        label ||
        stockStatus?.label ||
        t(statusKey);

    return (
        <View
            testID={testID}
            accessible={true}
            accessibilityLabel={displayLabel}
            style={[
                styles.badge,

                {
                    backgroundColor:
                        palette.background
                },

                style
            ]}
        >
            {showIcon && (
                <Ionicons
                    name={configuration.icon}
                    size={15}
                    color={foreground}
                    accessible={false}
                />
            )}

            <Text
                style={[
                    styles.label,
                    {
                        color: foreground
                    }
                ]}
            >
                {displayLabel}
            </Text>
        </View>
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    badge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 6,
        gap: 5,
        maxWidth: "100%"
    },

    label: {
        fontSize: 12,
        fontWeight: "600",
        lineHeight: 18,
        flexShrink: 1
    }
});