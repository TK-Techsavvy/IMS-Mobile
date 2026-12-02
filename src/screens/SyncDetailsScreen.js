
import React from "react";

import {
    View,
    Text,
    StyleSheet,
    Switch,
    ActivityIndicator,
    TouchableOpacity,
    Alert
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    SettingsLayout,
    SettingsSection,
    SettingsRow,
    InfoBanner,
    PrimaryButton
} from "../components/SettingsUI";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    useSync
} from "../context/SyncContext";

import {
    SYNC_STATUS
} from "../services/syncService";

// ==========================================
// STATUS PRESENTATION
// ==========================================

function getStatusPresentation(
    status,
    colors
) {
    switch (status) {
        case SYNC_STATUS.SUCCESS:
            return {
                title: "syncSuccess",
                icon: "checkmark-circle-outline",
                color: colors.green,
                background: colors.greenLight
            };

        case SYNC_STATUS.SYNCING:
            return {
                title: "syncSyncing",
                icon: "sync-outline",
                color: colors.blue,
                background: colors.blueLight
            };

        case SYNC_STATUS.PARTIAL:
            return {
                title: "syncPartial",
                icon: "alert-circle-outline",
                color: colors.orange,
                background: colors.orangeLight
            };

        case SYNC_STATUS.FAILED:
            return {
                title: "syncFailed",
                icon: "close-circle-outline",
                color: colors.red,
                background: colors.redLight
            };

        case SYNC_STATUS.OFFLINE:
            return {
                title: "syncOffline",
                icon: "cloud-offline-outline",
                color: colors.orange,
                background: colors.orangeLight
            };

        default:
            return {
                title: "syncIdle",
                icon: "sync-outline",
                color: colors.blue,
                background: colors.blueLight
            };
    }
}

// ==========================================
// MAIN SCREEN
// ==========================================

export default function SyncDetailsScreen({
    navigation
}) {
    const {
        colors,
        t,
        formatNumber,
        formatDateTime
    } = usePreferences();

    const {
        isOnline
    } = useNetwork();

    const {
        ready,
        status,
        automatic,
        lastSynced,
        recordCount,
        error,
        storageError,
        savingPreferences,
        syncing,
        retryAttempt,
        nextRetryAt,
        maxRetries,
        syncNow,
        updateAutomatic,
        clearHistory,
        resetPreferences,
        cancelScheduledRetry,
        retryLoadPreferences
    } = useSync();

    const presentation =
        getStatusPresentation(
            status,
            colors
        );

    const busy =
        !ready ||
        syncing ||
        savingPreferences;

    // ======================================
    // CLEAR HISTORY CONFIRMATION
    // ======================================

    const confirmClearHistory = () => {
        if (busy) {
            return;
        }

        Alert.alert(
            t("clearSyncHistory"),
            t("clearSyncHistoryConfirm"),
            [
                {
                    text: t("cancel"),
                    style: "cancel"
                },
                {
                    text: t("clear"),
                    style: "destructive",

                    onPress: async () => {
                        const success =
                            await clearHistory();

                        if (success) {
                            Alert.alert(
                                t("success"),
                                t("syncHistoryCleared")
                            );
                        }
                    }
                }
            ]
        );
    };

    // ======================================
    // RESET PREFERENCES CONFIRMATION
    // ======================================

    const confirmResetPreferences = () => {
        if (busy) {
            return;
        }

        Alert.alert(
            t("resetSyncPreferences"),
            t("resetSyncPreferencesConfirm"),
            [
                {
                    text: t("cancel"),
                    style: "cancel"
                },
                {
                    text: t("reset"),

                    onPress: async () => {
                        const success =
                            await resetPreferences();

                        if (success) {
                            Alert.alert(
                                t("success"),
                                t("syncPreferencesReset")
                            );
                        }
                    }
                }
            ]
        );
    };

    // ======================================
    // CANCEL RETRY
    // ======================================

    const handleCancelRetry = () => {
        cancelScheduledRetry();

        Alert.alert(
            t("dataSynchronisation"),
            t("syncRetryCancelled")
        );
    };

    // ======================================
    // LOADING STATE
    // ======================================

    if (!ready) {
        return (
            <SettingsLayout
                title={t("dataSynchronisation")}
                navigation={navigation}
            >
                <View style={styles.loading}>
                    <ActivityIndicator
                        size="large"
                        color={colors.blue}
                    />

                    <Text
                        style={[
                            styles.description,
                            { color: colors.muted }
                        ]}
                    >
                        {t("loading")}
                    </Text>
                </View>
            </SettingsLayout>
        );
    }

    // ======================================
    // MAIN INTERFACE
    // ======================================

    return (
        <SettingsLayout
            title={t("dataSynchronisation")}
            navigation={navigation}
        >
            {/* SYNCHRONISATION STATUS */}

            <View
                style={[
                    styles.hero,
                    {
                        backgroundColor:
                            colors.surface,

                        borderColor:
                            colors.border
                    }
                ]}
            >
                <View
                    style={[
                        styles.heroIcon,
                        {
                            backgroundColor:
                                presentation.background
                        }
                    ]}
                >
                    {syncing ? (
                        <ActivityIndicator
                            size="large"
                            color={presentation.color}
                        />
                    ) : (
                        <Ionicons
                            name={presentation.icon}
                            size={43}
                            color={presentation.color}
                        />
                    )}
                </View>

                <Text
                    style={[
                        styles.heroTitle,
                        { color: colors.text }
                    ]}
                >
                    {t(presentation.title)}
                </Text>

                <Text
                    style={[
                        styles.description,
                        { color: colors.muted }
                    ]}
                >
                    {t("syncDescription")}
                </Text>

                {!!nextRetryAt && (
                    <Text
                        style={[
                            styles.retryNotice,
                            { color: colors.orange }
                        ]}
                    >
                        {t("syncRetryScheduled")}
                    </Text>
                )}
            </View>

            {/* SYNCHRONISATION ERROR */}

            {!!error && (
                <View style={styles.spacing}>
                    <InfoBanner
                        message={t(error)}
                        danger={
                            status ===
                            SYNC_STATUS.FAILED
                        }
                    />
                </View>
            )}

            {/* PREFERENCE STORAGE ERROR */}

            {!!storageError && (
                <View style={styles.spacing}>
                    <InfoBanner
                        message={t(storageError)}
                        danger
                    />

                    <TouchableOpacity
                        accessibilityRole="button"
                        disabled={busy}
                        onPress={
                            retryLoadPreferences
                        }
                        style={styles.retryLink}
                    >
                        <Ionicons
                            name="refresh-outline"
                            size={19}
                            color={colors.blue}
                        />

                        <Text
                            style={[
                                styles.linkText,
                                { color: colors.blue }
                            ]}
                        >
                            {t("retryLoadPreferences")}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* SYNCHRONISATION INFORMATION */}

            <SettingsSection
                title={t("syncStatus")}
            >
                <SettingsRow
                    title={t("connectionStatus")}
                    subtitle={
                        isOnline
                            ? t("connected")
                            : t("disconnected")
                    }
                    icon="wifi-outline"
                    right={
                        <Ionicons
                            name={
                                isOnline
                                    ? "checkmark-circle"
                                    : "alert-circle-outline"
                            }
                            size={22}
                            color={
                                isOnline
                                    ? colors.green
                                    : colors.orange
                            }
                        />
                    }
                />

                <SettingsRow
                    title={t("lastSynced")}
                    subtitle={
                        lastSynced
                            ? formatDateTime(lastSynced)
                            : t("syncNever")
                    }
                    icon="time-outline"
                />

                <SettingsRow
                    title={t("syncedRecords")}
                    subtitle={
                        recordCount !== null
                            ? formatNumber(recordCount)
                            : "—"
                    }
                    icon="layers-outline"
                />

                {retryAttempt > 0 && (
                    <SettingsRow
                        title={t("syncRetryAttempt")}
                        subtitle={
                            `${retryAttempt} / ${maxRetries}`
                        }
                        icon="refresh-outline"
                    />
                )}

                {!!nextRetryAt && (
                    <SettingsRow
                        title={t("syncNextRetry")}
                        subtitle={
                            formatDateTime(nextRetryAt)
                        }
                        icon="timer-outline"
                    />
                )}
            </SettingsSection>

            {/* RETRY LIMIT NOTICE */}

            {
                status === SYNC_STATUS.FAILED &&
                retryAttempt >= maxRetries &&
                !nextRetryAt && (
                    <View style={styles.spacing}>
                        <InfoBanner
                            message={
                                t("syncRetryLimitReached")
                            }
                        />
                    </View>
                )
            }

            {/* MANUAL SYNCHRONISATION */}

            <View style={styles.spacing}>
                <PrimaryButton
                    title={t("syncNow")}
                    loading={syncing}
                    disabled={
                        !isOnline || busy
                    }
                    onPress={syncNow}
                />
            </View>

            {/* CANCEL SCHEDULED RETRY */}

            {!!nextRetryAt && (
                <TouchableOpacity
                    accessibilityRole="button"
                    disabled={syncing}
                    onPress={handleCancelRetry}
                    style={[
                        styles.outlineButton,
                        {
                            borderColor:
                                colors.orange
                        }
                    ]}
                >
                    <Ionicons
                        name="close-circle-outline"
                        size={21}
                        color={colors.orange}
                    />

                    <Text
                        style={[
                            styles.buttonText,
                            { color: colors.orange }
                        ]}
                    >
                        {t("syncCancelRetry")}
                    </Text>
                </TouchableOpacity>
            )}

            {/* SYNCHRONISATION PREFERENCES */}

            <SettingsSection
                title={t("syncPreferences")}
            >
                <SettingsRow
                    title={t("automaticSync")}
                    subtitle={
                        t("syncAutomaticNotice")
                    }
                    icon="sync-outline"
                    right={
                        <Switch
                            value={automatic}
                            disabled={
                                savingPreferences
                            }
                            onValueChange={
                                updateAutomatic
                            }
                            trackColor={{
                                false: colors.border,
                                true: colors.blue
                            }}
                            thumbColor="#FFFFFF"
                        />
                    }
                />
            </SettingsSection>

            {/* SYNCHRONISATION HISTORY */}

            <SettingsSection
                title={t("syncHistory")}
            >
                <SettingsRow
                    title={t("clearSyncHistory")}
                    icon="trash-outline"
                    danger
                    onPress={
                        busy
                            ? undefined
                            : confirmClearHistory
                    }
                />

                <SettingsRow
                    title={t("resetSyncPreferences")}
                    icon="refresh-circle-outline"
                    onPress={
                        busy
                            ? undefined
                            : confirmResetPreferences
                    }
                />
            </SettingsSection>

            {/* INFORMATION NOTICES */}

            <View style={styles.spacing}>
                <InfoBanner
                    message={
                        t("syncPersistentNotice")
                    }
                />
            </View>

            <View style={styles.spacing}>
                <InfoBanner
                    message={
                        t("syncRetryNotice")
                    }
                />
            </View>

            <View style={styles.spacing}>
                <InfoBanner
                    message={
                        t("syncHistoryNotice")
                    }
                />
            </View>

            <InfoBanner
                message={
                    t("syncReadOnlyNotice")
                }
            />
        </SettingsLayout>
    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
    loading: {
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
        gap: 15
    },

    hero: {
        alignItems: "center",
        borderRadius: 18,
        borderWidth: 1,
        padding: 25,
        marginBottom: 20
    },

    heroIcon: {
        width: 86,
        height: 86,
        borderRadius: 43,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18
    },

    heroTitle: {
        fontSize: 20,
        fontWeight: "800",
        textAlign: "center"
    },

    description: {
        fontSize: 13,
        lineHeight: 21,
        textAlign: "center",
        marginTop: 10
    },

    retryNotice: {
        fontSize: 13,
        fontWeight: "700",
        textAlign: "center",
        marginTop: 12
    },

    spacing: {
        marginBottom: 20
    },

    retryLink: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 7,
        marginTop: 12
    },

    linkText: {
        fontSize: 13,
        fontWeight: "600"
    },

    outlineButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderRadius: 12,
        padding: 15,
        gap: 9,
        marginBottom: 20
    },

    buttonText: {
        fontSize: 14,
        fontWeight: "700",
        textAlign: "center",
        flexShrink: 1
    }
});
