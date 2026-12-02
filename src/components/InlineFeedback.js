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

import AccessibleIconButton from
    "./AccessibleIconButton";

const ICONS = {
    success: "checkmark-circle-outline",
    warning: "warning-outline",
    danger: "alert-circle-outline",
    error: "alert-circle-outline",
    info: "information-circle-outline",
    neutral: "information-circle-outline"
};

export default function InlineFeedback({
    type = "info",

    title,

    message,

    onDismiss,

    style,

    testID
}) {
    const {
        colors,
        semantic,
        isDark,
        t
    } = useDesignSystem();

    const key =
        type === "error"
            ? "danger"
            : type;

    const palette =
        semantic[key] ||
        semantic.info;

    const lightForeground = {
        success: "#047857",
        warning: "#92400E",
        danger: "#B91C1C",
        info: "#1D4ED8",
        neutral: "#475569"
    };

    const foreground = isDark
        ? palette.foreground
        : lightForeground[key] ||
            lightForeground.info;

    if (!title && !message) {
        return null;
    }

    return (
        <View
            testID={testID}

            style={[
                styles.container,
                {
                    backgroundColor:
                        palette.background,

                    borderColor:
                        foreground + "45"
                },
                style
            ]}
        >
            <Ionicons
                name={
                    ICONS[type] ||
                    ICONS.info
                }

                size={23}

                color={foreground}

                accessible={false}
            />

            <View style={styles.content}>
                {!!title && (
                    <Text
                        accessibilityLiveRegion="polite"

                        style={[
                            styles.title,
                            {
                                color: foreground
                            }
                        ]}
                    >
                        {title}
                    </Text>
                )}

                {!!message && (
                    <Text
                        accessibilityLiveRegion={
                            title ? "none" : "polite"
                        }

                        style={[
                            styles.message,
                            {
                                color: foreground
                            }
                        ]}
                    >
                        {message}
                    </Text>
                )}
            </View>

            {typeof onDismiss === "function" && (
                <AccessibleIconButton
                    icon="close-outline"

                    label={t("dismissMessage")}

                    color={foreground}

                    backgroundColor="transparent"

                    onPress={onDismiss}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        padding: 13,
        gap: 10
    },

    content: {
        flex: 1,
        minWidth: 0
    },

    title: {
        fontSize: 14,
        fontWeight: "700",
        lineHeight: 21
    },

    message: {
        fontSize: 13,
        lineHeight: 20
    }
});