
import React, { useMemo } from "react";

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
    useNetwork
} from "../context/NetworkContext";

import {
    usePreferences
} from "../context/PreferencesContext";

// ==========================================
// CONNECTION STATUS CARD
// ==========================================

export default function ConnectionStatusCard() {

    const navigation = useNavigation();

    const {
        colors,
        t,
        formatDateTime,
        formatNumber
    } = usePreferences();

    const {
        status,
        network,
        backendAvailable,
        responseTime,
        lastSuccessfulConnection,
        checkedAt,
        checking,
        connectionRestored,
        refreshConnection
    } = useNetwork();

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    // ======================================
    // CONNECTION PRESENTATION
    // ======================================

    const presentation = useMemo(() => {

        switch (status) {

            case "online":

                return {
                    title: t("connected"),
                    subtitle: t("backendAvailable"),
                    icon: "wifi-outline",
                    color: colors.green,
                    background: colors.greenLight
                };

            case "offline":

                return {
                    title: t("disconnected"),
                    subtitle: t("noNetworkConnection"),
                    icon: "cloud-offline-outline",
                    color: colors.orange,
                    background: colors.orangeLight
                };

            case "server_unavailable":

                return {
                    title: t("serverUnavailable"),
                    subtitle: t("backendUnavailable"),
                    icon: "server-outline",
                    color: colors.red,
                    background: colors.redLight
                };

            default:

                return {
                    title: t("checkingConnection"),
                    subtitle: t("connectionDiagnostics"),
                    icon: "sync-outline",
                    color: colors.blue,
                    background: colors.blueLight
                };

        }

    }, [status, colors, t]);

    // ======================================
    // NETWORK TYPE
    // ======================================

    const networkType = useMemo(() => {

        switch (network?.type) {

            case "wifi":
                return t("wifi");

            case "cellular":
                return t("cellular");

            case "ethernet":
                return t("ethernet");

            case "none":
                return t("disconnected");

            default:
                return t("unknownConnection");

        }

    }, [network?.type, t]);

    // ======================================
    // BACKEND STATUS
    // ======================================

    const backendStatus =
        backendAvailable === true
            ? t("available")
            : backendAvailable === false
                ? t("unavailable")
                : "—";

    const backendColor =
        backendAvailable === true
            ? colors.green
            : backendAvailable === false
                ? colors.red
                : colors.muted;

    // ======================================
    // RESPONSE TIME
    // ======================================

    const responseLabel =
        responseTime !== null &&
        responseTime !== undefined &&
        Number.isFinite(Number(responseTime))
            ? `${formatNumber(Number(responseTime))} ms`
            : "—";

    // ======================================
    // RETRY CONNECTION
    // ======================================

    const handleRefresh = async () => {

        if (checking) {
            return;
        }

        try {

            await refreshConnection();

        } catch (error) {

            console.warn(
                "Connection refresh failed:",
                error.message
            );

        }

    };

    // ======================================
    // RENDER
    // ======================================

    return (

        <View style={styles.container}>

            {/* SECTION HEADER */}

            <View style={styles.sectionHeader}>

                <Text style={styles.sectionTitle}>
                    {t("connectionStatus")}
                </Text>

                <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={handleRefresh}
                    disabled={checking}
                    accessibilityRole="button"
                    accessibilityLabel={t("retryConnection")}
                >

                    {checking ? (

                        <ActivityIndicator
                            size="small"
                            color={colors.blue}
                        />

                    ) : (

                        <Ionicons
                            name="refresh-outline"
                            size={21}
                            color={colors.blue}
                        />

                    )}

                </TouchableOpacity>

            </View>

            {/* CONNECTION CARD */}

            <View style={styles.card}>

                {/* MAIN STATUS */}

                <View style={styles.statusRow}>

                    <View
                        style={[
                            styles.statusIcon,
                            {
                                backgroundColor:
                                    presentation.background
                            }
                        ]}
                    >

                        <Ionicons
                            name={presentation.icon}
                            size={27}
                            color={presentation.color}
                        />

                    </View>

                    <View style={styles.statusContent}>

                        <Text
                            style={[
                                styles.statusTitle,
                                {
                                    color: presentation.color
                                }
                            ]}
                        >
                            {presentation.title}
                        </Text>

                        <Text style={styles.statusSubtitle}>
                            {presentation.subtitle}
                        </Text>

                    </View>

                    <View
                        style={[
                            styles.statusDot,
                            {
                                backgroundColor:
                                    presentation.color
                            }
                        ]}
                    />

                </View>

                {/* CONNECTION RESTORED */}

                {connectionRestored && (

                    <View style={styles.restoredBanner}>

                        <Ionicons
                            name="checkmark-circle-outline"
                            size={19}
                            color={colors.green}
                        />

                        <Text style={styles.restoredText}>
                            {t("connectionRestored")}
                        </Text>

                    </View>

                )}

                <View style={styles.divider} />

                {/* CONNECTION INFORMATION */}

                <View style={styles.metricsRow}>

                    <View style={styles.metric}>

                        <View style={styles.metricLabelRow}>

                            <Ionicons
                                name="server-outline"
                                size={15}
                                color={colors.muted}
                            />

                            <Text style={styles.metricLabel}>
                                {t("backendServer")}
                            </Text>

                        </View>

                        <Text
                            style={[
                                styles.metricValue,
                                {
                                    color: backendColor
                                }
                            ]}
                        >
                            {backendStatus}
                        </Text>

                    </View>

                    <View style={styles.verticalDivider} />

                    <View style={styles.metric}>

                        <View style={styles.metricLabelRow}>

                            <Ionicons
                                name="speedometer-outline"
                                size={15}
                                color={colors.muted}
                            />

                            <Text style={styles.metricLabel}>
                                {t("responseTime")}
                            </Text>

                        </View>

                        <Text style={styles.metricValue}>
                            {responseLabel}
                        </Text>

                    </View>

                </View>

                <View style={styles.divider} />

                {/* NETWORK TYPE */}

                <View style={styles.infoRow}>

                    <Text style={styles.infoLabel}>
                        {t("networkType")}
                    </Text>

                    <Text style={styles.infoValue}>
                        {networkType}
                    </Text>

                </View>

                {/* LAST CHECKED */}

                <View style={styles.infoRow}>

                    <Text style={styles.infoLabel}>
                        {t("lastChecked")}
                    </Text>

                    <Text style={styles.infoValue}>
                        {checkedAt
                            ? formatDateTime(checkedAt)
                            : "—"}
                    </Text>

                </View>

                {/* LAST SUCCESSFUL CONNECTION */}

                <View style={styles.infoRow}>

                    <Text style={styles.infoLabel}>
                        {t("lastSuccessfulConnection")}
                    </Text>

                    <Text style={styles.infoValue}>
                        {lastSuccessfulConnection
                            ? formatDateTime(
                                lastSuccessfulConnection
                            )
                            : t("neverConnected")}
                    </Text>

                </View>

                {/* CONNECTION DETAILS BUTTON */}

                <TouchableOpacity

                    style={styles.detailsButton}

                    onPress={() =>
                        navigation.navigate(
                            "ConnectionDetails"
                        )
                    }

                    activeOpacity={0.75}

                    accessibilityRole="button"

                >

                    <Ionicons
                        name="information-circle-outline"
                        size={20}
                        color={colors.blue}
                    />

                    <Text style={styles.detailsButtonText}>
                        {t("connectionDetails")}
                    </Text>

                    <Ionicons
                        name="chevron-forward"
                        size={19}
                        color={colors.blue}
                    />

                </TouchableOpacity>

            </View>

        </View>

    );

}

// ==========================================
// DYNAMIC THEME STYLES
// ==========================================

function createStyles(colors) {

    return StyleSheet.create({

        container: {
            marginBottom: 20
        },

        sectionHeader: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12
        },

        sectionTitle: {
            flex: 1,
            fontSize: 17,
            fontWeight: "700",
            color: colors.text
        },

        refreshButton: {
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        card: {
            backgroundColor: colors.surface,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16
        },

        statusRow: {
            flexDirection: "row",
            alignItems: "center"
        },

        statusIcon: {
            width: 54,
            height: 54,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center"
        },

        statusContent: {
            flex: 1,
            marginLeft: 12
        },

        statusTitle: {
            fontSize: 17,
            fontWeight: "700"
        },

        statusSubtitle: {
            fontSize: 12,
            color: colors.muted,
            marginTop: 5
        },

        statusDot: {
            width: 10,
            height: 10,
            borderRadius: 5,
            marginLeft: 8
        },

        restoredBanner: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.greenLight,
            borderRadius: 10,
            padding: 10,
            marginTop: 14
        },

        restoredText: {
            flex: 1,
            marginLeft: 8,
            color: colors.green,
            fontSize: 12,
            fontWeight: "600"
        },

        divider: {
            height: 1,
            backgroundColor: colors.border,
            marginVertical: 15
        },

        metricsRow: {
            flexDirection: "row",
            alignItems: "center"
        },

        metric: {
            flex: 1,
            paddingHorizontal: 4
        },

        metricLabelRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 5
        },

        metricLabel: {
            flexShrink: 1,
            fontSize: 11,
            color: colors.muted
        },

        metricValue: {
            fontSize: 16,
            fontWeight: "700",
            color: colors.text,
            marginTop: 8
        },

        verticalDivider: {
            width: 1,
            height: 42,
            backgroundColor: colors.border,
            marginHorizontal: 12
        },

        infoRow: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            marginBottom: 12
        },

        infoLabel: {
            flex: 1,
            fontSize: 12,
            color: colors.muted
        },

        infoValue: {
            flex: 1,
            fontSize: 12,
            fontWeight: "600",
            color: colors.text,
            textAlign: "right"
        },

        detailsButton: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.blueLight,
            borderRadius: 12,
            padding: 13,
            marginTop: 4
        },

        detailsButtonText: {
            flex: 1,
            marginLeft: 9,
            fontSize: 13,
            fontWeight: "600",
            color: colors.blue
        }

    });

}
