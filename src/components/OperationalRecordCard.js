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

import {
    getStatusColors
} from "../theme/colors";

export default function OperationalRecordCard({
    title,
    subtitle,
    identifier,
    icon = "document-text-outline",
    status,
    statusType = "info",
    fields = [],
    footerLabel,
    footerValue,
    onPress
}) {
    const {
        colors,
        isDark
    } = usePreferences();

    const palette = getStatusColors(
        statusType,
        colors
    );

    const foreground = isDark
        ? palette.color
        : ({
            success: "#047857",
            warning: "#92400E",
            danger: "#B91C1C",
            error: "#B91C1C",
            info: "#1D4ED8"
        }[statusType] || palette.color);

    const content = (
        <>
            <View style={styles.header}>
                <View
                    style={[
                        styles.icon,
                        {
                            backgroundColor:
                                colors.blueLight
                        }
                    ]}
                >
                    <Ionicons
                        name={icon}
                        size={25}
                        color={colors.blue}
                        accessible={false}
                    />
                </View>

                <View style={styles.headerContent}>
                    <Text
                        style={[
                            styles.title,
                            { color: colors.text }
                        ]}
                    >
                        {title}
                    </Text>

                    {!!subtitle && (
                        <Text
                            style={[
                                styles.subtitle,
                                { color: colors.muted }
                            ]}
                        >
                            {subtitle}
                        </Text>
                    )}

                    {!!identifier && (
                        <Text
                            style={[
                                styles.subtitle,
                                { color: colors.muted }
                            ]}
                        >
                            {identifier}
                        </Text>
                    )}
                </View>

                {typeof onPress === "function" && (
                    <Ionicons
                        name="chevron-forward-outline"
                        size={20}
                        color={colors.muted}
                    />
                )}
            </View>

            {fields.length > 0 && (
                <View
                    style={[
                        styles.fields,
                        {
                            borderTopColor:
                                colors.divider
                        }
                    ]}
                >
                    {fields.map((field, index) => (
                        <View
                            key={field.key || index}
                            style={styles.field}
                        >
                            <Text
                                style={[
                                    styles.fieldLabel,
                                    { color: colors.muted }
                                ]}
                            >
                                {field.label}
                            </Text>

                            <Text
                                style={[
                                    styles.fieldValue,
                                    { color: colors.text }
                                ]}
                            >
                                {field.value ?? "—"}
                            </Text>
                        </View>
                    ))}
                </View>
            )}

            <View style={styles.footer}>
                <View style={styles.footerContent}>
                    {!!footerLabel && (
                        <Text
                            style={[
                                styles.fieldLabel,
                                { color: colors.muted }
                            ]}
                        >
                            {footerLabel}
                        </Text>
                    )}

                    {footerValue != null && (
                        <Text
                            style={[
                                styles.footerValue,
                                { color: colors.text }
                            ]}
                        >
                            {footerValue}
                        </Text>
                    )}
                </View>

                {!!status && (
                    <View
                        style={[
                            styles.badge,
                            {
                                backgroundColor:
                                    palette.background
                            }
                        ]}
                    >
                        <Text
                            style={[
                                styles.badgeText,
                                { color: foreground }
                            ]}
                        >
                            {status}
                        </Text>
                    </View>
                )}
            </View>
        </>
    );

    const cardStyle = [
        styles.card,
        {
            backgroundColor: colors.surface,
            borderColor: colors.border
        }
    ];

    if (typeof onPress !== "function") {
        return (
            <View style={cardStyle}>
                {content}
            </View>
        );
    }

    return (
        <Pressable
            accessibilityRole="button"

            accessibilityLabel={[
                title,
                subtitle,
                identifier,
                ...fields.map(
                    field =>
                        `${field.label}: ${field.value}`
                ),
                footerLabel,
                footerValue,
                status
            ].filter(Boolean).join(", ")}

            onPress={onPress}

            style={({ pressed }) => [
                ...cardStyle,
                {
                    opacity: pressed ? 0.8 : 1
                }
            ]}
        >
            {content}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
        gap: 14
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    icon: {
        width: 48,
        height: 48,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center"
    },

    headerContent: {
        flex: 1,
        minWidth: 0,
        gap: 4
    },

    title: {
        fontSize: 16,
        fontWeight: "700",
        lineHeight: 23
    },

    subtitle: {
        fontSize: 12,
        lineHeight: 19
    },

    fields: {
        borderTopWidth: 1,
        paddingTop: 12,
        gap: 10
    },

    field: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        gap: 8
    },

    fieldLabel: {
        fontSize: 12,
        lineHeight: 19
    },

    fieldValue: {
        fontSize: 13,
        fontWeight: "600",
        flexShrink: 1
    },

    footer: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },

    footerContent: {
        flexGrow: 1,
        gap: 4
    },

    footerValue: {
        fontSize: 19,
        fontWeight: "800"
    },

    badge: {
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8
    },

    badgeText: {
        fontSize: 12,
        fontWeight: "700"
    }
});