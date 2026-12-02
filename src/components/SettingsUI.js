import React from "react";

import {
    View,
    Text,
    Pressable,
    ScrollView,
    StyleSheet,
    useWindowDimensions
} from "react-native";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import AccessibleIconButton from
    "./AccessibleIconButton";

import DesignButton from "./DesignButton";

import InlineFeedback from "./InlineFeedback";

// ==========================================
// SETTINGS LAYOUT
// ==========================================

export function SettingsLayout({
    title,
    subtitle,
    navigation,
    children
}) {
    const {
        colors,
        t
    } = usePreferences();

    const {
        width
    } = useWindowDimensions();

    const padding =
        width < 360
            ? 12
            : width >= 768
                ? 24
                : 16;

    return (
        <SafeAreaView
            edges={[
                "top",
                "bottom",
                "left",
                "right"
            ]}

            style={[
                styles.screen,
                {
                    backgroundColor:
                        colors.primary
                }
            ]}
        >
            <View style={styles.header}>
                {!!navigation && (
                    <AccessibleIconButton
                        icon="arrow-back"

                        label={t("back")}

                        color={colors.headerText}

                        backgroundColor="transparent"

                        onPress={() =>
                            navigation.goBack()
                        }
                    />
                )}

                <View style={styles.headerContent}>
                    <Text
                        accessibilityRole="header"

                        style={[
                            styles.headerTitle,
                            {
                                color:
                                    colors.headerText
                            }
                        ]}
                    >
                        {title}
                    </Text>

                    {!!subtitle && (
                        <Text
                            style={[
                                styles.headerSubtitle,
                                {
                                    color:
                                        colors.headerMuted
                                }
                            ]}
                        >
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>

            <ScrollView
                style={[
                    styles.scroll,
                    {
                        backgroundColor:
                            colors.background
                    }
                ]}

                contentContainerStyle={
                    styles.scrollContent
                }

                keyboardShouldPersistTaps="handled"

                showsVerticalScrollIndicator={false}
            >
                <View
                    style={[
                        styles.content,
                        {
                            paddingHorizontal:
                                padding
                        }
                    ]}
                >
                    {children}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// ==========================================
// SETTINGS SECTION
// ==========================================

export function SettingsSection({
    title,
    children
}) {
    const {
        colors
    } = usePreferences();

    return (
        <View style={styles.section}>
            {!!title && (
                <Text
                    accessibilityRole="header"

                    style={[
                        styles.sectionTitle,
                        { color: colors.text }
                    ]}
                >
                    {title}
                </Text>
            )}

            <View
                style={[
                    styles.card,
                    {
                        backgroundColor:
                            colors.surface,

                        borderColor:
                            colors.border
                    }
                ]}
            >
                {children}
            </View>
        </View>
    );
}

// ==========================================
// SETTINGS ROW
// ==========================================

export function SettingsRow({
    title,
    subtitle,
    icon,
    onPress,
    right,
    danger = false
}) {
    const {
        colors,
        isDark
    } = usePreferences();

    const {
        fontScale
    } = useWindowDimensions();

    const interactive =
        typeof onPress === "function";

    const foreground = danger
        ? isDark
            ? colors.red
            : "#B91C1C"
        : colors.text;

    const content = (
        <>
            {!!icon && (
                <View
                    style={[
                        styles.rowIcon,
                        {
                            backgroundColor:
                                danger
                                    ? colors.redLight
                                    : colors.blueLight
                        }
                    ]}
                >
                    <Ionicons
                        name={icon}

                        size={22}

                        color={
                            danger
                                ? foreground
                                : colors.blue
                        }

                        accessible={false}
                    />
                </View>
            )}

            <View style={styles.rowContent}>
                <Text
                    style={[
                        styles.rowTitle,
                        { color: foreground }
                    ]}
                >
                    {title}
                </Text>

                {!!subtitle && (
                    <Text
                        style={[
                            styles.rowSubtitle,
                            { color: colors.muted }
                        ]}
                    >
                        {subtitle}
                    </Text>
                )}
            </View>

            {right != null ? (
                <View style={styles.right}>
                    {right}
                </View>
            ) : interactive ? (
                <Ionicons
                    name="chevron-forward-outline"

                    size={20}

                    color={colors.muted}

                    accessible={false}
                />
            ) : null}
        </>
    );

    const rowStyle = [
        styles.row,
        {
            borderBottomColor:
                colors.divider,

            flexWrap:
                fontScale >= 1.6
                    ? "wrap"
                    : "nowrap"
        }
    ];

    if (!interactive) {
        return (
            <View style={rowStyle}>
                {content}
            </View>
        );
    }

    return (
        <Pressable
            accessibilityRole="button"

            accessibilityLabel={[
                title,
                subtitle
            ].filter(Boolean).join(", ")}

            onPress={onPress}

            style={({ pressed }) => [
                ...rowStyle,
                {
                    backgroundColor:
                        pressed
                            ? colors.surfaceSecondary
                            : colors.surface
                }
            ]}
        >
            {content}
        </Pressable>
    );
}

// ==========================================
// INFORMATION BANNER
// ==========================================

export function InfoBanner({
    message,
    danger = false
}) {
    return (
        <InlineFeedback
            type={danger ? "danger" : "info"}

            message={message}

            style={styles.banner}
        />
    );
}

// ==========================================
// PRIMARY BUTTON
// ==========================================

export function PrimaryButton({
    title,
    onPress,
    loading = false,
    disabled = false
}) {
    return (
        <DesignButton
            title={title}
            onPress={onPress}
            loading={loading}
            disabled={disabled}
            variant="primary"
            fullWidth
        />
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    screen: {
        flex: 1
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 14,
        gap: 10
    },

    headerContent: {
        flex: 1,
        minWidth: 0
    },

    headerTitle: {
        fontSize: 23,
        fontWeight: "800",
        lineHeight: 31
    },

    headerSubtitle: {
        fontSize: 12,
        lineHeight: 19,
        marginTop: 4
    },

    scroll: {
        flex: 1
    },

    scrollContent: {
        flexGrow: 1
    },

    content: {
        width: "100%",
        maxWidth: 960,
        alignSelf: "center",
        paddingVertical: 18
    },

    section: {
        marginBottom: 23
    },

    sectionTitle: {
        fontSize: 15,
        fontWeight: "700",
        lineHeight: 23,
        marginBottom: 10
    },

    card: {
        borderWidth: 1,
        borderRadius: 16,
        overflow: "hidden"
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 70,
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderBottomWidth:
            StyleSheet.hairlineWidth,
        gap: 12
    },

    rowIcon: {
        width: 43,
        height: 43,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center"
    },

    rowContent: {
        flex: 1,
        minWidth: 0
    },

    rowTitle: {
        fontSize: 14,
        fontWeight: "600",
        lineHeight: 21
    },

    rowSubtitle: {
        fontSize: 12,
        lineHeight: 19,
        marginTop: 4
    },

    right: {
        flexShrink: 1
    },

    banner: {
        marginBottom: 16
    }
});