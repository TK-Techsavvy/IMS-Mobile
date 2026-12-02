import React from "react";

import {
    View,
    Text,
    Pressable,
    StyleSheet
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import AccessibleIconButton from
    "./AccessibleIconButton";

export default function NotificationAlertCard({
    title,
    message,
    timestamp,
    priority = "warning",
    read = false,
    onPress,
    onToggleRead
}) {
    const {
        colors,
        isDark,
        t,
        formatDateTime
    } = usePreferences();

    const critical =
        priority === "critical";

    const foreground = critical
        ? isDark
            ? colors.red
            : "#B91C1C"
        : isDark
            ? colors.orange
            : "#92400E";

    const background = critical
        ? colors.redLight
        : colors.orangeLight;

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor:
                        colors.surface,

                    borderColor:
                        read
                            ? colors.border
                            : foreground
                }
            ]}
        >
            <Pressable
                onPress={onPress}

                disabled={
                    typeof onPress !== "function"
                }

                accessibilityRole="button"

                accessibilityLabel={[
                    title,
                    message,
                    t(priority),
                    read
                        ? t("read")
                        : t("unread")
                ].filter(Boolean).join(", ")}

                style={({ pressed }) => [
                    styles.main,
                    {
                        opacity: pressed ? 0.8 : 1
                    }
                ]}
            >
                <View
                    style={[
                        styles.icon,
                        {
                            backgroundColor:
                                background
                        }
                    ]}
                >
                    <Ionicons
                        name={
                            critical
                                ? "alert-circle-outline"
                                : "warning-outline"
                        }

                        size={25}

                        color={foreground}
                    />
                </View>

                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        <Text
                            style={[
                                styles.title,
                                { color: colors.text }
                            ]}
                        >
                            {title}
                        </Text>

                        {!read && (
                            <View
                                style={[
                                    styles.dot,
                                    {
                                        backgroundColor:
                                            colors.blue
                                    }
                                ]}
                            />
                        )}
                    </View>

                    <Text
                        style={[
                            styles.message,
                            { color: colors.muted }
                        ]}
                    >
                        {message}
                    </Text>

                    {!!timestamp && (
                        <Text
                            style={[
                                styles.timestamp,
                                { color: colors.muted }
                            ]}
                        >
                            {formatDateTime(timestamp)}
                        </Text>
                    )}

                    <Text
                        style={[
                            styles.priority,
                            { color: foreground }
                        ]}
                    >
                        {t(priority)}
                    </Text>
                </View>
            </Pressable>

            {typeof onToggleRead === "function" && (
                <AccessibleIconButton
                    icon={
                        read
                            ? "mail-unread-outline"
                            : "checkmark-done-outline"
                    }

                    label={
                        read
                            ? t("markAsUnread")
                            : t("markAsRead")
                    }

                    onPress={onToggleRead}

                    backgroundColor="transparent"

                    color={colors.blue}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 16,
        padding: 13,
        marginBottom: 12,
        gap: 8
    },

    main: {
        flex: 1,
        flexDirection: "row",
        alignItems: "flex-start",
        minHeight: 48,
        gap: 12
    },

    icon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center"
    },

    content: {
        flex: 1,
        minWidth: 0,
        gap: 6
    },

    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },

    title: {
        flex: 1,
        fontSize: 15,
        fontWeight: "700",
        lineHeight: 22
    },

    dot: {
        width: 8,
        height: 8,
        borderRadius: 4
    },

    message: {
        fontSize: 13,
        lineHeight: 20
    },

    timestamp: {
        fontSize: 11,
        lineHeight: 17
    },

    priority: {
        fontSize: 12,
        fontWeight: "700"
    }
});