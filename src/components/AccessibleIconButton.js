import React from "react";

import {
    Pressable,
    View,
    Text,
    ActivityIndicator,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import useDesignSystem from
    "../hooks/useDesignSystem";

export default function AccessibleIconButton({
    icon,

    label,

    hint,

    onPress,

    disabled = false,

    loading = false,

    selected = false,

    badgeCount = 0,

    size = 48,

    iconSize = 23,

    color,

    backgroundColor,

    style,

    testID
}) {
    const {
        colors,
        formatNumber
    } = useDesignSystem();

    const unavailable =
        disabled ||
        loading ||
        typeof onPress !== "function";

    const buttonSize = Math.max(
        48,
        Number(size) || 48
    );

    const foreground =
        disabled
            ? colors.disabledText
            : color || colors.text;

    const count =
        Number.isFinite(Number(badgeCount))
            ? Math.max(
                0,
                Math.floor(Number(badgeCount))
            )
            : 0;

    const accessibilityLabel =
        count > 0
            ? `${label}, ${formatNumber(count)}`
            : label;

    return (
        <Pressable
            testID={testID}

            onPress={onPress}

            disabled={unavailable}

            accessibilityRole="button"

            accessibilityLabel={accessibilityLabel}

            accessibilityHint={hint}

            accessibilityState={{
                disabled: unavailable,
                busy: loading,
                selected
            }}

            style={({ pressed }) => [
                styles.button,

                {
                    backgroundColor:
                        backgroundColor ||
                        colors.surfaceSecondary,

                    opacity:
                        disabled
                            ? 0.55
                            : pressed
                                ? 0.75
                                : 1
                },

                style,

                {
                    minWidth: buttonSize,
                    minHeight: buttonSize
                }
            ]}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={foreground}
                />
            ) : (
                <Ionicons
                    name={icon}
                    size={iconSize}
                    color={foreground}
                    accessible={false}
                />
            )}

            {count > 0 && !loading && (
                <View
                    accessible={false}

                    importantForAccessibility={
                        "no-hide-descendants"
                    }

                    style={[
                        styles.badge,
                        {
                            backgroundColor:
                                colors.red
                        }
                    ]}
                >
                    <Text style={styles.badgeText}>
                        {count > 99 ? "99+" : count}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        position: "relative"
    },

    badge: {
        position: "absolute",
        top: 2,
        right: 2,
        minWidth: 19,
        minHeight: 19,
        borderRadius: 12,
        paddingHorizontal: 4,
        alignItems: "center",
        justifyContent: "center"
    },

    badgeText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "700"
    }
});