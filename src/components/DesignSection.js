import React from "react";

import {
    View,
    Text,
    Pressable,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import useDesignSystem from
    "../hooks/useDesignSystem";

// ==========================================
// DESIGN SECTION
// ==========================================

export default function DesignSection({
    title,
    subtitle,
    icon,
    actionLabel,
    onAction,
    children,
    style,
    contentStyle,
    testID
}) {
    const {
        colors,
        isDark,
        tokens
    } = useDesignSystem();

    const hasAction =
        !!actionLabel &&
        typeof onAction === "function";

    const accent = isDark
        ? colors.blue
        : "#0869B4";

    return (
        <View
            testID={testID}
            style={[
                {
                    marginBottom:
                        tokens.spacing.section
                },
                style
            ]}
        >
            {(title || subtitle || hasAction) && (
                <View style={styles.header}>
                    <View style={styles.heading}>
                        <View style={styles.titleRow}>
                            {!!icon && (
                                <Ionicons
                                    name={icon}
                                    size={22}
                                    color={accent}
                                    accessible={false}
                                />
                            )}

                            {!!title && (
                                <Text
                                    accessibilityRole="header"
                                    style={[
                                        styles.title,
                                        {
                                            color:
                                                colors.text
                                        }
                                    ]}
                                >
                                    {title}
                                </Text>
                            )}
                        </View>

                        {!!subtitle && (
                            <Text
                                style={[
                                    styles.subtitle,
                                    {
                                        color:
                                            colors.muted
                                    }
                                ]}
                            >
                                {subtitle}
                            </Text>
                        )}
                    </View>

                    {hasAction && (
                        <Pressable
                            onPress={onAction}
                            accessibilityRole="button"
                            accessibilityLabel={
                                actionLabel
                            }
                            style={({ pressed }) => [
                                styles.action,
                                {
                                    opacity:
                                        pressed
                                            ? 0.6
                                            : 1
                                }
                            ]}
                        >
                            <Text
                                style={[
                                    styles.actionText,
                                    {
                                        color: accent
                                    }
                                ]}
                            >
                                {actionLabel}
                            </Text>

                            <Ionicons
                                name="chevron-forward"
                                size={15}
                                color={accent}
                                accessible={false}
                            />
                        </Pressable>
                    )}
                </View>
            )}

            <View
                style={[
                    styles.content,
                    contentStyle
                ]}
            >
                {children}
            </View>
        </View>
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 12
    },

    heading: {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 150,
        minWidth: 0
    },

    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },

    title: {
        fontSize: 18,
        fontWeight: "700",
        lineHeight: 26,
        flexShrink: 1
    },

    subtitle: {
        fontSize: 13,
        lineHeight: 20,
        marginTop: 4
    },

    action: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 48,
        minWidth: 48,
        paddingHorizontal: 8,
        gap: 4,
        maxWidth: "100%"
    },

    actionText: {
        fontSize: 13,
        fontWeight: "600",
        flexShrink: 1
    },

    content: {
        gap: 12
    }
});