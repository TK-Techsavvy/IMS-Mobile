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
// DESIGN CARD
// ==========================================

export default function DesignCard({
    children,
    title,
    subtitle,
    icon,
    iconColor,
    onPress,
    disabled = false,
    elevated = false,
    padding,
    style,
    contentStyle,
    accessibilityLabel,
    accessibilityHint,
    testID
}) {
    const {
        colors,
        tokens,
        shadow
    } = useDesignSystem();

    const interactive =
        typeof onPress === "function";

    const cardStyle = [
        styles.container,

        {
            backgroundColor: colors.surface,

            borderColor: colors.border,

            borderRadius: tokens.radius.lg,

            padding:
                padding ??
                tokens.componentSize.cardPadding
        },

        elevated
            ? shadow("small")
            : null,

        style
    ];

    const content = (
        <>
            {(title || subtitle || icon) && (
                <View style={styles.header}>
                    {!!icon && (
                        <View
                            style={[
                                styles.iconContainer,
                                {
                                    backgroundColor:
                                        colors.blueLight
                                }
                            ]}
                        >
                            <Ionicons
                                name={icon}
                                size={23}
                                color={
                                    iconColor ||
                                    colors.blue
                                }
                                accessible={false}
                            />
                        </View>
                    )}

                    <View style={styles.heading}>
                        {!!title && (
                            <Text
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

                    {interactive && (
                        <Ionicons
                            name="chevron-forward"
                            size={19}
                            color={colors.muted}
                            accessible={false}
                        />
                    )}
                </View>
            )}

            {children != null && (
                <View
                    style={[
                        styles.content,

                        title || subtitle || icon
                            ? styles.contentSpacing
                            : null,

                        contentStyle
                    ]}
                >
                    {children}
                </View>
            )}
        </>
    );

    if (interactive) {
        return (
            <Pressable
                testID={testID}
                onPress={onPress}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={
                    accessibilityLabel ||
                    title
                }
                accessibilityHint={
                    accessibilityHint
                }
                accessibilityState={{
                    disabled
                }}
                style={({ pressed }) => [
                    ...cardStyle,

                    {
                        opacity:
                            disabled
                                ? 0.5
                                : pressed
                                    ? 0.85
                                    : 1,

                        minHeight: 48
                    }
                ]}
            >
                {content}
            </Pressable>
        );
    }

    return (
        <View
            testID={testID}
            style={cardStyle}
        >
            {content}
        </View>
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    container: {
        borderWidth: 1
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center"
    },

    heading: {
        flex: 1,
        minWidth: 0
    },

    title: {
        fontSize: 16,
        fontWeight: "700",
        lineHeight: 24
    },

    subtitle: {
        fontSize: 13,
        lineHeight: 20,
        marginTop: 3
    },

    content: {
        minWidth: 0
    },

    contentSpacing: {
        marginTop: 16
    }
});