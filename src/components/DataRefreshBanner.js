
import React from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

// ==========================================
// DATA REFRESH BANNER
// ==========================================

export default function DataRefreshBanner({
    stale = false,
    refreshing = false,
    error = null,
    lastUpdated = null,
    onRetry
}) {
    const {
        colors,
        t,
        formatDateTime
    } = usePreferences();

    if (
        !stale &&
        !refreshing &&
        !error
    ) {
        return null;
    }

    const warning =
        stale || Boolean(error);

    const accent = warning
        ? colors.orange
        : colors.blue;

    const background = warning
        ? colors.orangeLight
        : colors.blueLight;

    const title = stale
        ? t("staleDataTitle")
        : error
            ? t("dataRefreshFailed")
            : t("refreshingData");

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor:
                        background,

                    borderColor:
                        accent
                }
            ]}
        >
            <View style={styles.content}>
                {refreshing ? (
                    <ActivityIndicator
                        size="small"
                        color={accent}
                    />
                ) : (
                    <Ionicons
                        name={
                            error?.icon ||
                            "alert-circle-outline"
                        }
                        size={23}
                        color={accent}
                    />
                )}

                <View style={styles.details}>
                    <Text
                        style={[
                            styles.title,
                            { color: colors.text }
                        ]}
                    >
                        {title}
                    </Text>

                    {!!error?.message && (
                        <Text
                            style={[
                                styles.message,
                                { color: colors.muted }
                            ]}
                        >
                            {error.message}
                        </Text>
                    )}

                    {stale && !error && (
                        <Text
                            style={[
                                styles.message,
                                { color: colors.muted }
                            ]}
                        >
                            {t("staleDataDescription")}
                        </Text>
                    )}

                    {!!lastUpdated && (
                        <Text
                            style={[
                                styles.timestamp,
                                { color: colors.muted }
                            ]}
                        >
                            {t("lastUpdated")}:{" "}
                            {formatDateTime(lastUpdated)}
                        </Text>
                    )}
                </View>
            </View>

            {
                !refreshing &&
                error?.showRetry &&
                typeof onRetry === "function" && (
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={onRetry}
                        style={styles.retryButton}
                    >
                        <Ionicons
                            name="refresh-outline"
                            size={17}
                            color={accent}
                        />

                        <Text
                            style={[
                                styles.retryText,
                                { color: accent }
                            ]}
                        >
                            {t("apiRetry")}
                        </Text>
                    </TouchableOpacity>
                )
            }
        </View>
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    container: {
        borderRadius: 13,
        borderWidth: 1,
        padding: 14,
        marginBottom: 14
    },

    content: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 11
    },

    details: {
        flex: 1
    },

    title: {
        fontSize: 14,
        fontWeight: "700"
    },

    message: {
        fontSize: 12,
        lineHeight: 19,
        marginTop: 5
    },

    timestamp: {
        fontSize: 11,
        marginTop: 7
    },

    retryButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        minHeight: 44,
        gap: 6,
        marginTop: 4
    },

    retryText: {
        fontSize: 13,
        fontWeight: "700"
    }
});
