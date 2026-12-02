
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

import {
    formatStorageSize
} from "../utils/storageUtils";

export default function SecureStorageCard() {
    const navigation = useNavigation();

    const {
        colors,
        t,
        locale,
        formatNumber
    } = usePreferences();

    const {
        information,
        available,
        loading,
        refreshing,
        error
    } = useSecureInventory();

    const accent = error
        ? colors.orange
        : available
            ? colors.green
            : colors.blue;

    const background = error
        ? colors.orangeLight
        : available
            ? colors.greenLight
            : colors.blueLight;

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t("secureStorage")}
            activeOpacity={0.8}
            onPress={() =>
                navigation.navigate("SecureStorage")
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
                    { backgroundColor: background }
                ]}
            >
                <Ionicons
                    name="shield-checkmark-outline"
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
                    {t("secureStorage")}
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
                                ? t("encryptedInventory")
                                : t("noStoredInventory")}
                    </Text>
                )}

                {available && !error && (
                    <Text
                        style={[
                            styles.information,
                            { color: accent }
                        ]}
                    >
                        {formatNumber(information.count)}
                        {" "}
                        {t("storedRecords")}
                        {" · "}
                        {formatStorageSize(
                            information.storageBytes,
                            locale
                        )}
                    </Text>
                )}

                {refreshing && !loading && (
                    <Text
                        style={[
                            styles.subtitle,
                            { color: colors.muted }
                        ]}
                    >
                        {t("refreshingData")}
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

    information: {
        fontSize: 12,
        fontWeight: "600",
        marginTop: 5
    },

    loader: {
        alignSelf: "flex-start",
        marginTop: 7
    }
});
