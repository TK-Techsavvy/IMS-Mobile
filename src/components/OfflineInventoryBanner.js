import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

export default function OfflineInventoryBanner({
    cachedAt
}) {
    const {
        colors,
        t,
        formatDateTime
    } = usePreferences();

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor:
                        colors.orangeLight,

                    borderColor:
                        colors.orange
                }
            ]}
            accessibilityLiveRegion="polite"
        >
            <Ionicons
                name="cloud-offline-outline"
                size={27}
                color={colors.orange}
            />

            <View style={styles.content}>
                <Text
                    style={[
                        styles.title,
                        { color: colors.orange }
                    ]}
                >
                    {t("offlineMode")}
                    {" — "}
                    {t("readOnly")}
                </Text>

                <Text
                    style={[
                        styles.description,
                        { color: colors.text }
                    ]}
                >
                    {t("offlineInventoryNotice")}
                </Text>

                <Text
                    style={[
                        styles.timestamp,
                        { color: colors.orange }
                    ]}
                >
                    {t("lastDownloaded")}:{" "}
                    {cachedAt
                        ? formatDateTime(cachedAt)
                        : "—"}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "flex-start",
        borderWidth: 1,
        borderRadius: 13,
        padding: 15,
        gap: 12,
        marginBottom: 16
    },

    content: {
        flex: 1
    },

    title: {
        fontSize: 14,
        fontWeight: "800",
        marginBottom: 6
    },

    description: {
        fontSize: 12,
        lineHeight: 19
    },

    timestamp: {
        fontSize: 11,
        fontWeight: "600",
        marginTop: 8
    }
});