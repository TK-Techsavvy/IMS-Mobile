
import React from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    useNavigation
} from "@react-navigation/native";

import {
    usePreferences
} from "../context/PreferencesContext";

import useSecureInventory from "../hooks/useSecureInventory";

export default function OfflineInventoryCard() {
    const navigation = useNavigation();

    const {
        colors,
        t,
        formatNumber,
        formatDateTime
    } = usePreferences();

    const {
        information,
        available,
        loading,
        error
    } = useSecureInventory();

    const accent = error
        ? colors.orange
        : available
            ? colors.green
            : colors.blue;

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t("offlineInventory")}
            activeOpacity={0.8}
            onPress={() =>
                navigation.navigate("OfflineInventory")
            }
            style={[
                styles.card,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                }
            ]}
        >
            <View
                style={[
                    styles.iconContainer,
                    {
                        backgroundColor: available
                            ? colors.greenLight
                            : colors.blueLight
                    }
                ]}
            >
                <Ionicons
                    name="cloud-download-outline"
                    size={25}
                    color={accent}
                />
            </View>

            <View style={styles.content}>
                <Text
                    style={[
                        styles.title,
                        { color: colors.text }
                    ]}
                >
                    {t("offlineInventory")}
                </Text>

                {loading ? (
                    <ActivityIndicator
                        size="small"
                        color={colors.blue}
                        style={styles.loader}
                    />
                ) : (
                    <Text
                        style={[
                            styles.subtitle,
                            { color: colors.muted }
                        ]}
                    >
                        {error
                            ? t("secureStorageLoadFailed")
                            : available
                                ? `${formatNumber(
                                    information.count
                                )} ${t("storedRecords")}`
                                : t("noStoredInventory")}
                    </Text>
                )}

                {available && !error && (
                    <Text
                        style={[
                            styles.timestamp,
                            { color: colors.muted }
                        ]}
                    >
                        {t("lastDownloaded")}:{" "}
                        {formatDateTime(
                            information.cachedAt
                        )}
                    </Text>
                )}
            </View>

            <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.muted}
            />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 15,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
        gap: 13
    },

    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center"
    },

    content: {
        flex: 1
    },

    title: {
        fontSize: 15,
        fontWeight: "700"
    },

    subtitle: {
        fontSize: 12,
        lineHeight: 19,
        marginTop: 4
    },

    timestamp: {
        fontSize: 11,
        lineHeight: 17,
        marginTop: 4
    },

    loader: {
        alignSelf: "flex-start",
        marginTop: 7
    }
});
