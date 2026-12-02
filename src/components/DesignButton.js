import React from "react";

import {
    Pressable,
    Text,
    View,
    ActivityIndicator,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import useDesignSystem from
    "../hooks/useDesignSystem";

// ==========================================
// BUTTON VARIANTS
// ==========================================

function getButtonColors(
    variant,
    colors,
    isDark
) {
    switch (variant) {
        case "secondary":
            return {
                background:
                    colors.surfaceSecondary,
                foreground: colors.text,
                border: colors.border
            };

        case "outline":
            return {
                background: "transparent",
                foreground: isDark
                    ? colors.blue
                    : "#0869B4",
                border: colors.blue
            };

        case "danger":
            return {
                background: isDark
                    ? "#F87171"
                    : "#B91C1C",

                foreground: isDark
                    ? "#450A0A"
                    : "#FFFFFF",

                border: "transparent"
            };

        case "ghost":
            return {
                background: "transparent",

                foreground: isDark
                    ? colors.blue
                    : "#0869B4",

                border: "transparent"
            };

        default:
            return {
                background: isDark
                    ? colors.button
                    : "#0869B4",

                foreground: colors.buttonText,

                border: "transparent"
            };
    }
}

// ==========================================
// DESIGN BUTTON
// ==========================================

export default function DesignButton({
    title,
    onPress,
    icon,
    trailingIcon,
    variant = "primary",
    loading = false,
    loadingTitle,
    disabled = false,
    fullWidth = true,
    accessibilityLabel,
    accessibilityHint,
    style,
    testID
}) {
    const {
        colors,
        isDark,
        tokens
    } = useDesignSystem();

    const unavailable =
        disabled ||
        loading ||
        typeof onPress !== "function";

    const palette = getButtonColors(
        variant,
        colors,
        isDark
    );

    const foreground = disabled
        ? colors.disabledText
        : palette.foreground;

    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            disabled={unavailable}
            accessibilityRole="button"
            accessibilityLabel={
                loading
                    ? loadingTitle ||
                        accessibilityLabel ||
                        title
                    : accessibilityLabel ||
                        title
            }
            accessibilityHint={
                accessibilityHint
            }
            accessibilityState={{
                disabled: unavailable,
                busy: loading
            }}
            style={({ pressed }) => [
                styles.button,

                {
                    backgroundColor:
                        disabled
                            ? colors.disabled
                            : palette.background,

                    borderColor:
                        disabled
                            ? colors.disabled
                            : palette.border,

                    borderRadius:
                        tokens.radius.md,

                    minHeight:
                        tokens.componentSize
                            .buttonHeight,

                    alignSelf:
                        fullWidth
                            ? "stretch"
                            : "flex-start",

                    opacity:
                        pressed && !unavailable
                            ? 0.82
                            : 1
                },

                style
            ]}
        >
            <View style={styles.content}>
                {loading ? (
                    <ActivityIndicator
                        size="small"
                        color={foreground}
                    />
                ) : icon ? (
                    <Ionicons
                        name={icon}
                        size={20}
                        color={foreground}
                        accessible={false}
                    />
                ) : null}

                <Text
                    style={[
                        styles.title,
                        {
                            color: foreground
                        }
                    ]}
                >
                    {loading && loadingTitle
                        ? loadingTitle
                        : title}
                </Text>

                {!loading && trailingIcon && (
                    <Ionicons
                        name={trailingIcon}
                        size={19}
                        color={foreground}
                        accessible={false}
                    />
                )}
            </View>
        </Pressable>
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    button: {
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        justifyContent: "center",
        alignItems: "center"
    },

    content: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9
    },

    title: {
        fontSize: 14,
        fontWeight: "700",
        lineHeight: 21,
        textAlign: "center",
        flexShrink: 1
    }
});