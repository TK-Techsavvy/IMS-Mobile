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

import DesignButton from "./DesignButton";

const CONFIGURATION = {
    empty: {
        icon: "file-tray-outline",
        semantic: "neutral",
        title: "noRecordsAvailable",
        message: "noRecordsDescription"
    },

    search: {
        icon: "search-outline",
        semantic: "neutral",
        title: "noSearchResults",
        message: "adjustSearchFilters"
    },

    error: {
        icon: "alert-circle-outline",
        semantic: "danger",
        title: "operationFailed",
        message: "operationFailedDescription"
    },

    offline: {
        icon: "cloud-offline-outline",
        semantic: "neutral",
        title: "connectionUnavailable",
        message: "checkConnectionDescription"
    },

    server: {
        icon: "server-outline",
        semantic: "warning",
        title: "serverUnavailable",
        message: "serverUnavailableDescription"
    },

    permission: {
        icon: "shield-outline",
        semantic: "warning",
        title: "accessRestricted",
        message: "accessRestrictedDescription"
    },

    session: {
        icon: "lock-closed-outline",
        semantic: "warning",
        title: "sessionExpired",
        message: "sessionExpiredDescription"
    },

    success: {
        icon: "checkmark-circle-outline",
        semantic: "success",
        title: "operationSuccessful",
        message: "operationSuccessfulDescription"
    }
};

export default function FeedbackState({
    type = "empty",

    title,

    message,

    icon,

    actionLabel,

    onAction,

    secondaryActionLabel,

    onSecondaryAction,

    loading = false,

    compact = false,

    style,

    testID
}) {
    const {
        colors,
        semantic,
        t
    } = useDesignSystem();

    const configuration =
        CONFIGURATION[type] ||
        CONFIGURATION.empty;

    const palette =
        semantic[configuration.semantic];

    const displayTitle =
        title || t(configuration.title);

    const displayMessage =
        message || t(configuration.message);

    return (
        <View
            testID={testID}

            style={[
                styles.container,
                {
                    paddingVertical:
                        compact ? 22 : 42
                },
                style
            ]}
        >
            <View
                style={[
                    styles.iconContainer,
                    {
                        backgroundColor:
                            palette.background
                    }
                ]}
            >
                <Ionicons
                    name={icon || configuration.icon}

                    size={34}

                    color={palette.foreground}

                    accessible={false}
                />
            </View>

            <Text
                accessibilityRole="header"

                accessibilityLiveRegion={
                    type === "error"
                        ? "polite"
                        : "none"
                }

                style={[
                    styles.title,
                    {
                        color: colors.text
                    }
                ]}
            >
                {displayTitle}
            </Text>

            <Text
                style={[
                    styles.message,
                    {
                        color: colors.muted
                    }
                ]}
            >
                {displayMessage}
            </Text>

            {typeof onAction === "function" && (
                <DesignButton
                    title={
                        actionLabel ||
                        t("tryAgain")
                    }

                    onPress={onAction}

                    loading={loading}

                    style={styles.action}
                />
            )}

            {typeof onSecondaryAction === "function" &&
                !!secondaryActionLabel && (
                    <DesignButton
                        title={secondaryActionLabel}

                        onPress={onSecondaryAction}

                        variant="ghost"

                        disabled={loading}

                        style={styles.action}
                    />
                )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingHorizontal: 20,
        gap: 12
    },

    iconContainer: {
        width: 76,
        height: 76,
        borderRadius: 38,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 4
    },

    title: {
        fontSize: 19,
        fontWeight: "700",
        lineHeight: 27,
        textAlign: "center"
    },

    message: {
        fontSize: 14,
        lineHeight: 22,
        textAlign: "center",
        maxWidth: 420
    },

    action: {
        width: "100%",
        maxWidth: 320,
        alignSelf: "center",
        marginTop: 4
    }
});