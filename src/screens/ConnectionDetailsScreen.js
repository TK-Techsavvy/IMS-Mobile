
import React, { useMemo } from "react";

import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    API_BASE_URL
} from "../api/api";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedScroll,
    ThemedCard,
    ThemedButton,
    ThemedBanner,
    SectionTitle,
    InfoRow
} from "../components/ThemedUI";

// ==========================================
// CONNECTION DETAILS SCREEN
// ==========================================

export default function ConnectionDetailsScreen({
    navigation
}) {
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
        statusCode,
        reason,
        checkedAt,
        checking,
        isOnline,
        isOffline,
        isServerUnavailable,
        lastSuccessfulConnection,
        refreshConnection
    } = useNetwork();

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    // ======================================
    // CONNECTION STATUS
    // ======================================

    const connectionStatus = isOnline
        ? {
            label: t("connected"),
            description: t("backendAvailable"),
            icon: "wifi-outline",
            color: colors.green,
            background: colors.greenLight
        }
        : isOffline
            ? {
                label: t("disconnected"),
                description: t("noNetworkConnection"),
                icon: "cloud-offline-outline",
                color: colors.orange,
                background: colors.orangeLight
            }
            : isServerUnavailable
                ? {
                    label: t("serverUnavailable"),
                    description: t("backendUnavailable"),
                    icon: "server-outline",
                    color: colors.red,
                    background: colors.redLight
                }
                : {
                    label: t("checkingConnection"),
                    description: t("automaticMonitoring"),
                    icon: "sync-outline",
                    color: colors.blue,
                    background: colors.blueLight
                };

    // ======================================
    // NETWORK TYPE
    // ======================================

    const networkTypes = {
        wifi: "wifi",
        cellular: "cellular",
        ethernet: "ethernet",
        unknown: "unknownConnection",
        none: "disconnected"
    };

    const networkType = t(
        networkTypes[network?.type] ||
        "unknownConnection"
    );

    // ======================================
    // NETWORK AVAILABILITY
    // ======================================

    const networkAvailability =
        network?.isConnected === true
            ? t("connected")
            : network?.isConnected === false
                ? t("disconnected")
                : "—";

    const backendStatus =
        backendAvailable === true
            ? t("available")
            : backendAvailable === false
                ? t("unavailable")
                : "—";

    // ======================================
    // RESPONSE TIME
    // ======================================

    const formattedResponseTime =
        responseTime !== null &&
        responseTime !== undefined &&
        Number.isFinite(Number(responseTime))
            ? `${formatNumber(responseTime)} ms`
            : "—";

    // ======================================
    // TROUBLESHOOTING
    // ======================================

    const troubleshooting = [
        {
            icon: "wifi-outline",
            label: "checkWifi"
        },
        {
            icon: "server-outline",
            label: "checkBackend"
        },
        {
            icon: "layers-outline",
            label: "checkDatabase"
        },
        {
            icon: "phone-portrait-outline",
            label: "checkSameNetwork"
        },
        {
            icon: "globe-outline",
            label: "checkServerAddress"
        }
    ];

    // ======================================
    // REFRESH CONNECTION
    // ======================================

    const handleRefresh = async () => {
        if (checking) {
            return;
        }

        await refreshConnection();
    };

    // ======================================
    // USER INTERFACE
    // ======================================

    return (
        <ThemedScreen>

            <ThemedHeader
                title={t("connectionDetails")}
                subtitle="IMS Mobile"
                navigation={navigation}
                onRefresh={handleRefresh}
                refreshing={checking}
            />

            <ThemedScroll>

                {/* CONNECTION STATUS CARD */}

                <ThemedCard>

                    <View style={styles.hero}>

                        <View
                            style={[
                                styles.heroIcon,
                                {
                                    backgroundColor:
                                        connectionStatus.background
                                }
                            ]}
                        >
                            {checking ? (
                                <ActivityIndicator
                                    size="large"
                                    color={colors.blue}
                                />
                            ) : (
                                <Ionicons
                                    name={connectionStatus.icon}
                                    size={42}
                                    color={connectionStatus.color}
                                />
                            )}
                        </View>

                        <Text
                            style={[
                                styles.statusTitle,
                                {
                                    color:
                                        connectionStatus.color
                                }
                            ]}
                        >
                            {connectionStatus.label}
                        </Text>

                        <Text style={styles.statusDescription}>
                            {connectionStatus.description}
                        </Text>

                        <View
                            style={[
                                styles.statusBadge,
                                {
                                    backgroundColor:
                                        connectionStatus.background
                                }
                            ]}
                        >
                            <View
                                style={[
                                    styles.statusDot,
                                    {
                                        backgroundColor:
                                            connectionStatus.color
                                    }
                                ]}
                            />

                            <Text
                                style={[
                                    styles.statusBadgeText,
                                    {
                                        color:
                                            connectionStatus.color
                                    }
                                ]}
                            >
                                {connectionStatus.label}
                            </Text>
                        </View>

                    </View>

                </ThemedCard>

                {/* CONNECTION ERROR */}

                {!!reason && !isOnline && (
                    <ThemedBanner
                        type={
                            isServerUnavailable
                                ? "danger"
                                : "warning"
                        }
                        message={t(reason)}
                    />
                )}

                {/* NETWORK INFORMATION */}

                <SectionTitle
                    title={t("networkConnection")}
                />

                <ThemedCard>

                    <InfoRow
                        label={t("connectionStatus")}
                        value={networkAvailability}
                        icon="wifi-outline"
                    />

                    <InfoRow
                        label={t("networkType")}
                        value={networkType}
                        icon="globe-outline"
                        last
                    />

                </ThemedCard>

                {/* BACKEND INFORMATION */}

                <SectionTitle
                    title={t("backendServer")}
                />

                <ThemedCard>

                    <InfoRow
                        label={t("connectionStatus")}
                        value={backendStatus}
                        icon="server-outline"
                    />

                    <InfoRow
                        label={t("responseTime")}
                        value={formattedResponseTime}
                        icon="speedometer-outline"
                    />

                    <InfoRow
                        label={t("statusCode")}
                        value={
                            statusCode != null
                                ? String(statusCode)
                                : "—"
                        }
                        icon="code-outline"
                        last
                    />

                </ThemedCard>

                {/* SERVER ADDRESS */}

                <SectionTitle
                    title={t("serverAddress")}
                />

                <ThemedCard>

                    <View style={styles.addressRow}>

                        <View style={styles.smallIcon}>
                            <Ionicons
                                name="globe-outline"
                                size={24}
                                color={colors.blue}
                            />
                        </View>

                        <View style={styles.flex}>

                            <Text style={styles.label}>
                                API Base URL
                            </Text>

                            <Text
                                style={styles.address}
                                selectable
                            >
                                {API_BASE_URL}
                            </Text>

                        </View>

                    </View>

                </ThemedCard>

                {/* MONITORING INFORMATION */}

                <SectionTitle
                    title={t("automaticMonitoring")}
                />

                <ThemedCard>

                    <InfoRow
                        label={t("lastChecked")}
                        value={
                            checkedAt
                                ? formatDateTime(checkedAt)
                                : "—"
                        }
                        icon="time-outline"
                    />

                    <InfoRow
                        label={t("lastSuccessfulConnection")}
                        value={
                            lastSuccessfulConnection
                                ? formatDateTime(
                                    lastSuccessfulConnection
                                )
                                : t("neverConnected")
                        }
                        icon="checkmark-circle-outline"
                    />

                    <InfoRow
                        label={t("monitoringInterval")}
                        value="30 s"
                        icon="timer-outline"
                        last
                    />

                </ThemedCard>

                {/* OFFLINE INVENTORY SHORTCUT */}

                {(isOffline ||
                    isServerUnavailable) && (
                    <>

                        <ThemedBanner
                            type="warning"
                            message={
                                t("offlineInventoryNotice")
                            }
                        />

                        <ThemedButton
                            title={
                                t("viewOfflineInventory")
                            }
                            icon="cloud-download-outline"
                            onPress={() =>
                                navigation.navigate(
                                    "OfflineInventory"
                                )
                            }
                        />

                    </>
                )}

                {/* TROUBLESHOOTING */}

                <SectionTitle
                    title={
                        t("connectionTroubleshooting")
                    }
                />

                <ThemedCard>

                    {troubleshooting.map(
                        (item, index) => (
                            <View
                                key={item.label}
                                style={[
                                    styles.troubleshootingRow,
                                    index ===
                                    troubleshooting.length - 1 &&
                                    {
                                        borderBottomWidth: 0
                                    }
                                ]}
                            >

                                <View style={styles.smallIcon}>

                                    <Ionicons
                                        name={item.icon}
                                        size={21}
                                        color={colors.blue}
                                    />

                                </View>

                                <Text
                                    style={
                                        styles.troubleshootingText
                                    }
                                >
                                    {t(item.label)}
                                </Text>

                            </View>
                        )
                    )}

                </ThemedCard>

                {/* RETRY CONNECTION */}

                <View style={styles.buttonContainer}>

                    <ThemedButton
                        title={
                            checking
                                ? t("checkingConnection")
                                : t("retryConnection")
                        }
                        icon="refresh-outline"
                        loading={checking}
                        disabled={checking}
                        onPress={handleRefresh}
                    />

                </View>

                {/* FOOTER */}

                <View style={styles.footer}>

                    <Ionicons
                        name="shield-checkmark-outline"
                        size={23}
                        color={colors.muted}
                    />

                    <Text style={styles.footerText}>
                        IMS Mobile
                    </Text>

                    <Text style={styles.footerText}>
                        {t("connectionDiagnostics")}
                    </Text>

                </View>

            </ThemedScroll>

        </ThemedScreen>
    );
}

// ==========================================
// DYNAMIC STYLES
// ==========================================

function createStyles(colors) {
    return StyleSheet.create({

        flex: {
            flex: 1
        },

        hero: {
            alignItems: "center",
            paddingVertical: 22,
            paddingHorizontal: 10
        },

        heroIcon: {
            width: 90,
            height: 90,
            borderRadius: 25,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 18
        },

        statusTitle: {
            fontSize: 24,
            fontWeight: "800",
            textAlign: "center"
        },

        statusDescription: {
            fontSize: 13,
            color: colors.muted,
            textAlign: "center",
            lineHeight: 20,
            marginTop: 8
        },

        statusBadge: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 20,
            gap: 7,
            marginTop: 17
        },

        statusDot: {
            width: 8,
            height: 8,
            borderRadius: 4
        },

        statusBadgeText: {
            fontSize: 12,
            fontWeight: "700"
        },

        addressRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 13,
            paddingVertical: 5
        },

        smallIcon: {
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        label: {
            fontSize: 12,
            color: colors.muted,
            marginBottom: 5
        },

        address: {
            fontSize: 13,
            fontWeight: "700",
            color: colors.blue,
            lineHeight: 20
        },

        troubleshootingRow: {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 13,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            gap: 13
        },

        troubleshootingText: {
            flex: 1,
            fontSize: 13,
            lineHeight: 20,
            color: colors.text
        },

        buttonContainer: {
            marginTop: 18,
            marginBottom: 20
        },

        footer: {
            alignItems: "center",
            paddingVertical: 18,
            gap: 6
        },

        footerText: {
            fontSize: 11,
            color: colors.muted,
            textAlign: "center"
        }

    });
}
