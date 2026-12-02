
import React, {

    useState,

    useEffect,

    useCallback,

    useRef

} from "react";

import {

    View,

    Text,

    StyleSheet,

    TouchableOpacity,

    ActivityIndicator,

    Alert

} from "react-native";

import {

    Ionicons

} from "@expo/vector-icons";

import {

    useFocusEffect

} from "@react-navigation/native";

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

    useSession

} from "../context/SessionContext";

import {

    useSync

} from "../context/SyncContext";

import {

    getSecureInventoryInfo,

    removeOfflineInventory

} from "../services/offlineInventoryService";

import {

    formatStorageSize,

    getStorageValidity,

    formatStorageRemainingTime

} from "../utils/storageUtils";

// ==========================================
// SECURITY POLICIES
// ==========================================

const SECURITY_POLICIES = [

    {

        title: "accountSpecificEncryption",

        description:
            "accountSpecificEncryptionDescription",

        icon: "key-outline"

    },

    {

        title: "automaticLogoutCleanup",

        description:
            "automaticLogoutCleanupDescription",

        icon: "log-out-outline"

    },

    {

        title: "automaticCacheExpiration",

        description:
            "automaticCacheExpirationDescription",

        icon: "timer-outline"

    },

    {

        title: "offlineReadOnlyAccess",

        description:
            "offlineReadOnlyAccessDescription",

        icon: "lock-closed-outline"

    }

];

// ==========================================
// STORAGE STATISTIC CARD
// ==========================================

function StorageStat({

    title,

    value,

    icon,

    colors

}) {

    return (

        <View

            style={[

                styles.statCard,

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

                    styles.statIcon,

                    {

                        backgroundColor:
                            colors.blueLight

                    }

                ]}

            >

                <Ionicons

                    name={icon}

                    size={23}

                    color={colors.blue}

                />

            </View>

            <Text

                style={[

                    styles.statValue,

                    { color: colors.text }

                ]}

                numberOfLines={1}

                adjustsFontSizeToFit

            >

                {value}

            </Text>

            <Text

                style={[

                    styles.statLabel,

                    { color: colors.muted }

                ]}

            >

                {title}

            </Text>

        </View>

    );
}

// ==========================================
// MAIN SECURE STORAGE SCREEN
// ==========================================

export default function SecureStorageScreen({

    navigation

}) {

    const {

        colors,

        t,

        locale,

        formatDateTime,

        formatNumber

    } = usePreferences();

    const {

        user

    } = useSession();

    const {

        syncing,

        automatic,

        syncVersion,

        savingPreferences

    } = useSync();

    // ======================================
    // STATE
    // ======================================

    const [information, setInformation] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [clearing, setClearing] =
        useState(false);

    const [error, setError] =
        useState(null);

    const [now, setNow] =
        useState(Date.now());

    const mounted = useRef(false);

    const requestVersion = useRef(0);

    const clearingRef = useRef(false);

    const syncingRef = useRef(syncing);

    useEffect(() => {

        syncingRef.current = syncing;

    }, [syncing]);

    useEffect(() => {

        mounted.current = true;

        return () => {

            mounted.current = false;

            requestVersion.current += 1;

        };

    }, []);

    // ======================================
    // LOAD SECURE STORAGE
    // ======================================

    const loadStorage =
        useCallback(async (

            showLoading = false

        ) => {

            const version =
                ++requestVersion.current;

            if (showLoading) {

                setLoading(true);

            } else {

                setRefreshing(true);
            }

            setError(null);

            try {

                const result =
                    await getSecureInventoryInfo(
                        user
                    );

                if (

                    !mounted.current ||

                    version !==
                        requestVersion.current

                ) {

                    return;
                }

                setInformation(result);

                setNow(Date.now());

            } catch {

                if (

                    mounted.current &&

                    version ===
                        requestVersion.current

                ) {

                    setInformation(null);

                    setError(
                        "secureStorageLoadFailed"
                    );
                }

            } finally {

                if (

                    mounted.current &&

                    version ===
                        requestVersion.current

                ) {

                    setLoading(false);

                    setRefreshing(false);
                }
            }

        }, [user]);

    // ======================================
    // REFRESH ON SCREEN FOCUS
    // ======================================

    useFocusEffect(

        useCallback(() => {

            loadStorage(true);

            const timer = setInterval(

                () => {

                    setNow(Date.now());

                },

                1000

            );

            return () => {

                clearInterval(timer);

                requestVersion.current += 1;

            };

        }, [

            loadStorage,

            syncVersion

        ])

    );

    // ======================================
    // CACHE VALIDITY
    // ======================================

    const validity =
        getStorageValidity(

            information?.expiresAt,

            now

        );

    const available =

        information?.available === true &&

        !validity.expired;

    // Refresh storage information when the
    // displayed cache reaches expiration.

    useEffect(() => {

        if (

            information?.available &&

            validity.expired

        ) {

            loadStorage(false);
        }

    }, [

        information?.available,

        validity.expired,

        loadStorage

    ]);

    const busy =

        loading ||

        refreshing ||

        clearing ||

        syncing ||

        savingPreferences;

    // ======================================
    // CLEAR DOWNLOADED INVENTORY
    // ======================================

    const clearInventory =
        useCallback(async () => {

            if (

                clearingRef.current ||

                syncingRef.current

            ) {

                Alert.alert(

                    t("secureStorage"),

                    t("secureStorageBusy")

                );

                return;
            }

            clearingRef.current = true;

            setClearing(true);

            setError(null);

            // Invalidate older information
            // requests before deleting storage.

            requestVersion.current += 1;

            try {

                await removeOfflineInventory(
                    user
                );

                if (!mounted.current) {

                    return;
                }

                setInformation({

                    available: false,

                    count: 0,

                    storageBytes: 0,

                    cachedAt: null,

                    expiresAt: null,

                    encrypted: false,

                    encryptionAlgorithm:
                        "AES-256-GCM"

                });

                await loadStorage(false);

                if (mounted.current) {

                    Alert.alert(

                        t("success"),

                        t("secureInventoryCleared")

                    );
                }

            } catch {

                if (mounted.current) {

                    setError(
                        "secureStorageCleanupFailed"
                    );
                }

            } finally {

                clearingRef.current = false;

                if (mounted.current) {

                    setClearing(false);

                    setRefreshing(false);

                    setLoading(false);
                }
            }

        }, [

            user,

            t,

            loadStorage

        ]);

    // ======================================
    // CONFIRM INVENTORY REMOVAL
    // ======================================

    const confirmClearInventory = () => {

        if (busy) {

            return;
        }

        Alert.alert(

            t("clearDownloadedInventory"),

            t("clearSecureInventoryConfirm"),

            [

                {

                    text: t("cancel"),

                    style: "cancel"

                },

                {

                    text: t("clear"),

                    style: "destructive",

                    onPress: clearInventory

                }

            ]

        );
    };

    // ======================================
    // LOADING SCREEN
    // ======================================

    if (loading) {

        return (

            <SettingsLayout

                title={t("secureStorage")}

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

            title={t("secureStorage")}

            navigation={navigation}

        >

            {/* SECURITY OVERVIEW */}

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

                                available

                                    ? colors.greenLight

                                    : colors.blueLight

                        }

                    ]}

                >

                    <Ionicons

                        name={

                            available

                                ? "shield-checkmark-outline"

                                : "shield-outline"

                        }

                        size={44}

                        color={

                            available

                                ? colors.green

                                : colors.blue

                        }

                    />

                </View>

                <Text

                    style={[

                        styles.heroTitle,

                        { color: colors.text }

                    ]}

                >

                    {

                        available

                            ? t("encryptedInventory")

                            : t("noStoredInventory")

                    }

                </Text>

                <Text

                    style={[

                        styles.algorithm,

                        {

                            color:

                                available

                                    ? colors.green

                                    : colors.muted

                        }

                    ]}

                >

                    AES-256-GCM

                </Text>

                <Text

                    style={[

                        styles.description,

                        { color: colors.muted }

                    ]}

                >

                    {t("secureStorageDescription")}

                </Text>

            </View>

            {/* ERROR MESSAGE */}

            {!!error && (

                <View style={styles.sectionSpacing}>

                    <InfoBanner

                        message={t(error)}

                        danger

                    />

                </View>

            )}

            {/* STORAGE STATISTICS */}

            <View style={styles.statistics}>

                <StorageStat

                    title={t("storedRecords")}

                    value={

                        error

                            ? "—"

                            : formatNumber(

                                available

                                    ? information.count

                                    : 0

                            )

                    }

                    icon="layers-outline"

                    colors={colors}

                />

                <StorageStat

                    title={t("storageUsed")}

                    value={

                        error

                            ? "—"

                            : formatStorageSize(

                                available

                                    ? information.storageBytes

                                    : 0,

                                locale

                            )

                    }

                    icon="server-outline"

                    colors={colors}

                />

            </View>

            {/* STORAGE INFORMATION */}

            <SettingsSection

                title={t("storageInformation")}

            >

                <SettingsRow

                    title={t("lastDownloaded")}

                    subtitle={

                        available

                            ? formatDateTime(
                                information.cachedAt
                            )

                            : "—"

                    }

                    icon="time-outline"

                />

                <SettingsRow

                    title={t("cacheExpiration")}

                    subtitle={

                        available

                            ? formatDateTime(
                                information.expiresAt
                            )

                            : "—"

                    }

                    icon="calendar-outline"

                />

                <SettingsRow

                    title={t("encryptionAlgorithm")}

                    subtitle="AES-256-GCM"

                    icon="shield-checkmark-outline"

                />

                <SettingsRow

                    title={t("encryptionKeyStorage")}

                    subtitle="Expo SecureStore"

                    icon="key-outline"

                />

                <SettingsRow

                    title={t("cacheValidity")}

                    subtitle={
                        t("cacheValidityDuration")
                    }

                    icon="timer-outline"

                />

                <SettingsRow

                    title={t("offlineReadOnlyAccess")}

                    icon="lock-closed-outline"

                />

            </SettingsSection>

            {/* CACHE EXPIRATION PROGRESS */}

            {available && (

                <View

                    style={[

                        styles.validityCard,

                        {

                            backgroundColor:
                                colors.surface,

                            borderColor:
                                colors.border

                        }

                    ]}

                >

                    <Text

                        style={[

                            styles.validityTitle,

                            { color: colors.text }

                        ]}

                    >

                        {t("cacheValidity")}

                    </Text>

                    <View style={styles.validityRow}>

                        <Text

                            style={[

                                styles.validityLabel,

                                { color: colors.muted }

                            ]}

                        >

                            {t("cacheTimeRemaining")}

                        </Text>

                        <Text

                            style={[

                                styles.validityValue,

                                {

                                    color:

                                        validity.percentage <= 20

                                            ? colors.orange

                                            : colors.green

                                }

                            ]}

                        >

                            {

                                formatStorageRemainingTime(
                                    validity
                                )

                            }

                        </Text>

                    </View>

                    <View

                        style={[

                            styles.progressTrack,

                            {

                                backgroundColor:
                                    colors.border

                            }

                        ]}

                    >

                        <View

                            style={[

                                styles.progressFill,

                                {

                                    width:

                                        `${validity.percentage}%`,

                                    backgroundColor:

                                        validity.percentage <= 20

                                            ? colors.orange

                                            : colors.green

                                }

                            ]}

                        />

                    </View>

                </View>

            )}

            {/* NO CACHE NOTICE */}

            {!available && !error && (

                <View style={styles.sectionSpacing}>

                    <InfoBanner

                        message={

                            t(
                                "secureStorageUnavailableNotice"
                            )

                        }

                    />

                </View>

            )}

            {/* SECURITY POLICY */}

            <SettingsSection

                title={t("storageSecurityPolicy")}

            >

                {SECURITY_POLICIES.map(

                    policy => (

                        <SettingsRow

                            key={policy.title}

                            title={t(policy.title)}

                            subtitle={

                                t(policy.description)

                            }

                            icon={policy.icon}

                            right={

                                <Ionicons

                                    name="shield-checkmark-outline"

                                    size={21}

                                    color={colors.green}

                                />

                            }

                        />

                    )

                )}

            </SettingsSection>

            {/* OFFLINE INVENTORY NAVIGATION */}

            <View style={styles.sectionSpacing}>

                <PrimaryButton

                    title={t("viewOfflineInventory")}

                    disabled={clearing}

                    onPress={() =>

                        navigation.navigate(
                            "OfflineInventory"
                        )

                    }

                />

            </View>

            {/* REFRESH STORAGE INFORMATION */}

            <TouchableOpacity

                accessibilityRole="button"

                disabled={busy}

                onPress={() => loadStorage(false)}

                style={[

                    styles.outlineButton,

                    {

                        borderColor: colors.blue,

                        opacity: busy ? 0.5 : 1

                    }

                ]}

            >

                {refreshing ? (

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

                <Text

                    style={[

                        styles.buttonText,

                        { color: colors.blue }

                    ]}

                >

                    {t("refresh")}

                </Text>

            </TouchableOpacity>

            {/* AUTOMATIC SYNC NOTICE */}

            {automatic && (

                <View style={styles.sectionSpacing}>

                    <InfoBanner

                        message={

                            t(
                                "secureStorageAutomaticNotice"
                            )

                        }

                    />

                    <TouchableOpacity

                        accessibilityRole="button"

                        onPress={() =>

                            navigation.navigate(
                                "SyncDetails"
                            )

                        }

                        style={styles.syncLink}

                    >

                        <Text

                            style={[

                                styles.syncLinkText,

                                { color: colors.blue }

                            ]}

                        >

                            {t("syncPreferences")}

                        </Text>

                        <Ionicons

                            name="chevron-forward"

                            size={17}

                            color={colors.blue}

                        />

                    </TouchableOpacity>

                </View>

            )}

            {/* CLEAR DOWNLOADED INVENTORY */}

            <TouchableOpacity

                accessibilityRole="button"

                disabled={busy}

                onPress={confirmClearInventory}

                style={[

                    styles.outlineButton,

                    {

                        borderColor: colors.red,

                        opacity: busy ? 0.5 : 1

                    }

                ]}

            >

                {clearing ? (

                    <ActivityIndicator

                        size="small"

                        color={colors.red}

                    />

                ) : (

                    <Ionicons

                        name="trash-outline"

                        size={21}

                        color={colors.red}

                    />

                )}

                <Text

                    style={[

                        styles.buttonText,

                        { color: colors.red }

                    ]}

                >

                    {t("clearDownloadedInventory")}

                </Text>

            </TouchableOpacity>

            {/* STORAGE SIZE INFORMATION */}

            <InfoBanner

                message={t("secureStorageSizeNotice")}

            />

        </SettingsLayout>

    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

    loading: {

        padding: 40,

        alignItems: "center",

        justifyContent: "center",

        gap: 15

    },

    hero: {

        alignItems: "center",

        padding: 25,

        borderRadius: 18,

        borderWidth: 1,

        marginBottom: 20

    },

    heroIcon: {

        width: 88,

        height: 88,

        borderRadius: 44,

        alignItems: "center",

        justifyContent: "center",

        marginBottom: 18

    },

    heroTitle: {

        fontSize: 20,

        fontWeight: "800",

        textAlign: "center"

    },

    algorithm: {

        fontSize: 14,

        fontWeight: "700",

        marginTop: 9

    },

    description: {

        fontSize: 13,

        lineHeight: 21,

        textAlign: "center",

        marginTop: 10

    },

    statistics: {

        flexDirection: "row",

        gap: 12,

        marginBottom: 24

    },

    statCard: {

        flex: 1,

        borderWidth: 1,

        borderRadius: 16,

        padding: 16,

        minWidth: 0

    },

    statIcon: {

        width: 44,

        height: 44,

        borderRadius: 13,

        alignItems: "center",

        justifyContent: "center",

        marginBottom: 12

    },

    statValue: {

        fontSize: 24,

        fontWeight: "800"

    },

    statLabel: {

        fontSize: 12,

        marginTop: 6

    },

    validityCard: {

        borderWidth: 1,

        borderRadius: 16,

        padding: 17,

        marginBottom: 24

    },

    validityTitle: {

        fontSize: 15,

        fontWeight: "700",

        marginBottom: 15

    },

    validityRow: {

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "space-between",

        gap: 10,

        marginBottom: 12

    },

    validityLabel: {

        fontSize: 12,

        flex: 1

    },

    validityValue: {

        fontSize: 13,

        fontWeight: "700"

    },

    progressTrack: {

        height: 9,

        borderRadius: 10,

        overflow: "hidden"

    },

    progressFill: {

        height: "100%",

        borderRadius: 10

    },

    sectionSpacing: {

        marginBottom: 20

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

    },

    syncLink: {

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "flex-end",

        marginTop: 12,

        gap: 5

    },

    syncLinkText: {

        fontSize: 13,

        fontWeight: "600"

    }

});
