
import React, {
    useMemo
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    usePreferences
} from "../context/PreferencesContext";

// ==========================================
// CONNECTION BANNER
// ==========================================

export default function ConnectionBanner() {

    const {
        colors,
        t
    } = usePreferences();

    const {
        isOffline,
        isServerUnavailable,
        connectionRestored,
        checking,
        refreshConnection
    } = useNetwork();

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    // ======================================
    // BANNER PRESENTATION
    // ======================================

    const presentation = useMemo(() => {

        // OFFLINE

        if (isOffline) {

            return {

                title: t("noNetworkConnection"),

                message: t("offlineDataNotice"),

                icon: "cloud-offline-outline",

                color: colors.orange,

                background: colors.orangeLight,

                showRetry: true

            };

        }

        // SERVER UNAVAILABLE

        if (isServerUnavailable) {

            return {

                title: t("serverUnavailable"),

                message: t("checkBackend"),

                icon: "server-outline",

                color: colors.red,

                background: colors.redLight,

                showRetry: true

            };

        }

        // CONNECTION RESTORED

        if (connectionRestored) {

            return {

                title: t("connectionRestored"),

                message: t("backendAvailable"),

                icon: "checkmark-circle-outline",

                color: colors.green,

                background: colors.greenLight,

                showRetry: false

            };

        }

        // No banner when connected normally.

        return null;

    }, [
        isOffline,
        isServerUnavailable,
        connectionRestored,
        colors,
        t
    ]);

    // ======================================
    // RETRY CONNECTION
    // ======================================

    const handleRetry = async () => {

        if (checking) {

            return;

        }

        try {

            await refreshConnection();

        } catch (error) {

            console.warn(
                "Connection retry failed:",
                error?.message
            );

        }

    };

    // ======================================
    // HIDE BANNER
    // ======================================

    if (!presentation) {

        return null;

    }

    // ======================================
    // RENDER
    // ======================================

    return (

        <SafeAreaView

            edges={["top"]}

            style={[
                styles.safeArea,
                {
                    backgroundColor:
                        presentation.background
                }
            ]}

        >

            <View

                style={[
                    styles.container,
                    {
                        borderBottomColor:
                            presentation.color
                    }
                ]}

                accessibilityLiveRegion="polite"

            >

                {/* CONNECTION ICON */}

                <View style={styles.iconContainer}>

                    <Ionicons

                        name={presentation.icon}

                        size={25}

                        color={presentation.color}

                    />

                </View>

                {/* BANNER CONTENT */}

                <View style={styles.content}>

                    <Text

                        style={[
                            styles.title,
                            {
                                color:
                                    presentation.color
                            }
                        ]}

                    >

                        {presentation.title}

                    </Text>

                    <Text

                        style={[
                            styles.message,
                            {
                                color:
                                    presentation.color
                            }
                        ]}

                    >

                        {presentation.message}

                    </Text>

                </View>

                {/* RETRY BUTTON */}

                {presentation.showRetry && (

                    <TouchableOpacity

                        style={[
                            styles.retryButton,
                            {
                                borderColor:
                                    presentation.color
                            }
                        ]}

                        onPress={handleRetry}

                        disabled={checking}

                        activeOpacity={0.7}

                        accessibilityRole="button"

                        accessibilityLabel={
                            t("retryConnection")
                        }

                        accessibilityState={{
                            disabled: checking,
                            busy: checking
                        }}

                    >

                        {checking ? (

                            <ActivityIndicator

                                size="small"

                                color={
                                    presentation.color
                                }

                            />

                        ) : (

                            <Ionicons

                                name="refresh-outline"

                                size={21}

                                color={
                                    presentation.color
                                }

                            />

                        )}

                    </TouchableOpacity>

                )}

            </View>

        </SafeAreaView>

    );

}

// ==========================================
// DYNAMIC THEME STYLES
// ==========================================

function createStyles(colors) {

    return StyleSheet.create({

        safeArea: {
            width: "100%"
        },

        container: {
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1
        },

        iconContainer: {
            width: 32,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 10
        },

        content: {
            flex: 1
        },

        title: {
            fontSize: 13,
            fontWeight: "700"
        },

        message: {
            fontSize: 11,
            lineHeight: 17,
            marginTop: 4
        },

        retryButton: {
            width: 36,
            height: 36,
            borderRadius: 10,
            borderWidth: 1,
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 12
        }

    });

}
