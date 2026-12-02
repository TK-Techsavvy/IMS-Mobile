
import React from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    useNavigation
} from "@react-navigation/native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useSync
} from "../context/SyncContext";

export default function SynchronisationCard() {

    const navigation = useNavigation();

    const {
        colors,
        t,
        formatDateTime
    } = usePreferences();

    const {
        status,
        syncing,
        lastSynced
    } = useSync();

    const statusLabels = {
        idle: "syncIdle",
        syncing: "syncSyncing",
        success: "syncSuccess",
        partial: "syncPartial",
        failed: "syncFailed",
        offline: "syncOffline"
    };

    const statusColor =
        status === "success"
            ? colors.green
            : status === "failed"
                ? colors.red
                : status === "offline" ||
                  status === "partial"
                    ? colors.orange
                    : colors.blue;

    return (

        <TouchableOpacity
            activeOpacity={0.8}
            accessibilityRole="button"
            onPress={() =>
                navigation.navigate("SyncDetails")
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
                    styles.icon,
                    {
                        backgroundColor:
                            colors.blueLight
                    }
                ]}
            >

                {syncing ? (

                    <ActivityIndicator
                        color={colors.blue}
                    />

                ) : (

                    <Ionicons
                        name="sync-outline"
                        size={26}
                        color={colors.blue}
                    />

                )}

            </View>

            <View style={styles.content}>

                <Text
                    style={[
                        styles.title,
                        { color: colors.text }
                    ]}
                >
                    {t("dataSynchronisation")}
                </Text>

                <Text
                    style={[
                        styles.status,
                        { color: statusColor }
                    ]}
                >
                    {t(
                        statusLabels[status] ||
                        "syncIdle"
                    )}
                </Text>

                <Text
                    style={[
                        styles.subtitle,
                        { color: colors.muted }
                    ]}
                >

                    {lastSynced
                        ? formatDateTime(lastSynced)
                        : t("syncNever")}

                </Text>

            </View>

            <Ionicons
                name="chevron-forward"
                size={21}
                color={colors.muted}
            />

        </TouchableOpacity>

    );
}

const styles = StyleSheet.create({

    card: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 15,
        padding: 16,
        marginBottom: 20,
        gap: 12
    },

    icon: {
        width: 48,
        height: 48,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center"
    },

    content: {
        flex: 1
    },

    title: {
        fontSize: 14,
        fontWeight: "700"
    },

    status: {
        fontSize: 12,
        fontWeight: "600",
        marginTop: 5
    },

    subtitle: {
        fontSize: 11,
        marginTop: 5
    }

});
