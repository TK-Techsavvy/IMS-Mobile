import React, {
    useState,
    useMemo,
    useCallback,
    useRef,
    useEffect
} from "react";

import {
    View,
    Text,
    FlatList,
    StyleSheet,
    RefreshControl,
    Alert,
    useWindowDimensions
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useSession
} from "../context/SessionContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    getSessionVersion
} from "../services/sessionService";

import {
    loadOfflineInventory,
    removeOfflineInventory
} from "../services/offlineInventoryService";

import useCachedInventory from "../hooks/useCachedInventory";

import useSecureInventory from "../hooks/useSecureInventory";

import MedicineCard from "../components/MedicineCard";

import InventorySummary from "../components/InventorySummary";

import InventoryFilterBar from "../components/InventoryFilterBar";

import OfflineInventoryBanner from "../components/OfflineInventoryBanner";

import DesignCard from "../components/DesignCard";

import DesignButton from "../components/DesignButton";

import DesignStatusBadge from "../components/DesignStatusBadge";

import InlineFeedback from "../components/InlineFeedback";

import FeedbackState from "../components/FeedbackState";

import ProgressIndicator from "../components/ProgressIndicator";

import {
    ListSkeleton
} from "../components/SkeletonLayouts";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedDivider,
    InfoRow
} from "../components/ThemedUI";

import {
    filterMedicines,
    getMedicineStatistics,
    getMedicineCategories
} from "../utils/medicineUtils";

import {
    formatStorageSize
} from "../utils/storageUtils";

const CACHE_VALIDITY_MS =
    24 * 60 * 60 * 1000;

// ==========================================
// OFFLINE INVENTORY SCREEN
// ==========================================

export default function OfflineInventoryScreen({
    navigation
}) {
    const {
        colors,
        t,
        locale,
        formatNumber,
        formatDateTime
    } = usePreferences();

    const {
        user
    } = useSession();

    const {
        isOnline,
        isOffline,
        isServerUnavailable,
        refreshConnection
    } = useNetwork();

    const cache = useCachedInventory();

    const secureInventory = useSecureInventory();

    const {
        width
    } = useWindowDimensions();

    // ======================================
    // SCREEN STATE
    // ======================================

    const [search, setSearch] =
        useState("");

    const [status, setStatus] =
        useState("all");

    const [category, setCategory] =
        useState(null);

    const [downloading, setDownloading] =
        useState(false);

    const [removing, setRemoving] =
        useState(false);

    const [manualRefreshing, setManualRefreshing] =
        useState(false);

    const [operationFeedback, setOperationFeedback] =
        useState(null);

    const mountedRef = useRef(true);

    const operationRunning = useRef(false);

    const refreshRunning = useRef(false);

    const styles = useMemo(
        () => createStyles(colors, width),
        [colors, width]
    );

    // ======================================
    // COMPONENT LIFECYCLE
    // ======================================

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    const isCurrentOperation = version =>
        mountedRef.current &&
        getSessionVersion() === version;

    // ======================================
    // CACHE SECURITY
    // ======================================

    const restricted =
        cache.error?.authenticationError ||
        cache.error?.status === 401 ||
        cache.error?.status === 403 ||
        secureInventory.error?.authenticationError ||
        secureInventory.error?.status === 401 ||
        secureInventory.error?.status === 403;

    const cacheAvailable =
        cache.available &&
        !cache.expired &&
        !cache.error &&
        !removing &&
        !restricted;

    const medicines = useMemo(
        () =>
            cacheAvailable &&
            Array.isArray(cache.medicines)
                ? cache.medicines
                : [],
        [
            cacheAvailable,
            cache.medicines
        ]
    );

    const information =
        secureInventory.information;

    const busy =
        downloading ||
        removing;

    const refreshing =
        cache.refreshing ||
        secureInventory.refreshing ||
        manualRefreshing;

    // ======================================
    // INVENTORY STATISTICS
    // ======================================

    const statistics = useMemo(
        () => getMedicineStatistics(medicines),
        [medicines]
    );

    const categories = useMemo(
        () => getMedicineCategories(medicines),
        [medicines]
    );

    const filteredMedicines = useMemo(
        () =>
            filterMedicines(
                medicines,
                {
                    search,
                    status,
                    category
                }
            ),
        [
            medicines,
            search,
            status,
            category
        ]
    );

    const filtersActive =
        search.trim() !== "" ||
        status !== "all" ||
        category !== null;

    // ======================================
    // CACHE VALIDITY
    // ======================================

    const remainingMs = Math.max(
        0,
        Number(
            secureInventory.remainingMs || 0
        )
    );

    const remainingHours =
        Math.floor(
            remainingMs / (60 * 60 * 1000)
        );

    const remainingMinutes =
        Math.floor(
            (
                remainingMs %
                (60 * 60 * 1000)
            ) / (60 * 1000)
        );

    const remainingPercentage =
        Math.min(
            100,
            Math.max(
                0,
                remainingMs /
                    CACHE_VALIDITY_MS *
                    100
            )
        );

    // ======================================
    // CLEAR FILTERS
    // ======================================

    const clearFilters = useCallback(
        () => {
            setSearch("");
            setStatus("all");
            setCategory(null);
        },
        []
    );

    // ======================================
    // REFRESH LOCAL CACHE
    // ======================================

    const refreshCache = useCallback(
        async () => {
            if (refreshRunning.current) {
                return;
            }

            refreshRunning.current = true;

            const version =
                getSessionVersion();

            setManualRefreshing(true);

            try {
                await Promise.allSettled([
                    cache.refresh(),
                    secureInventory.refresh()
                ]);
            } finally {
                refreshRunning.current = false;

                if (
                    isCurrentOperation(version)
                ) {
                    setManualRefreshing(false);
                }
            }
        },
        [
            cache.refresh,
            secureInventory.refresh
        ]
    );

    // ======================================
    // DOWNLOAD ENCRYPTED INVENTORY
    // ======================================

    const downloadInventory = useCallback(
        async () => {
            if (
                operationRunning.current ||
                !user ||
                restricted
            ) {
                return;
            }

            operationRunning.current = true;

            const version =
                getSessionVersion();

            setDownloading(true);

            setOperationFeedback(null);

            try {
                await refreshConnection();

                if (
                    !isCurrentOperation(version)
                ) {
                    return;
                }

                const result =
                    await loadOfflineInventory(user);

                if (
                    !isCurrentOperation(version)
                ) {
                    return;
                }

                await Promise.allSettled([
                    cache.refresh(),
                    secureInventory.refresh()
                ]);

                if (
                    !isCurrentOperation(version)
                ) {
                    return;
                }

                // A live response is not necessarily
                // a successful encrypted cache write.

                if (
                    result?.source !== "live" ||
                    result?.encrypted !== true ||
                    result?.cacheWarning ||
                    !result?.cachedAt
                ) {
                    setOperationFeedback({
                        type: "warning",

                        title: t("offlineInventory"),

                        message:
                            result?.cacheWarning ||
                            t("secureStorageUnavailableNotice")
                    });

                    return;
                }

                setOperationFeedback({
                    type: "success",

                    title: t("operationSuccessful"),

                    message:
                        `${t("storedRecords")}: ` +
                        formatNumber(result.count)
                });

                clearFilters();
            } catch (err) {
                if (
                    isCurrentOperation(version)
                ) {
                    setOperationFeedback({
                        type: "danger",

                        title: t("operationFailed"),

                        message:
                            err?.message ||
                            t("operationFailedDescription")
                    });
                }
            } finally {
                operationRunning.current = false;

                if (
                    isCurrentOperation(version)
                ) {
                    setDownloading(false);
                }
            }
        },
        [
            user,
            restricted,
            refreshConnection,
            cache.refresh,
            secureInventory.refresh,
            clearFilters,
            formatNumber,
            t
        ]
    );

    // ======================================
    // REMOVE ENCRYPTED INVENTORY
    // ======================================

    const clearDownloadedInventory =
        useCallback(
            async () => {
                if (
                    operationRunning.current ||
                    !user ||
                    restricted
                ) {
                    return;
                }

                operationRunning.current = true;

                const version =
                    getSessionVersion();

                setRemoving(true);

                setOperationFeedback(null);

                // Hide previously displayed records
                // while secure removal is running.

                cache.clearData();

                secureInventory.clearData();

                try {
                    await removeOfflineInventory(user);

                    if (
                        !isCurrentOperation(version)
                    ) {
                        return;
                    }

                    clearFilters();

                    await Promise.allSettled([
                        cache.refresh(),
                        secureInventory.refresh()
                    ]);

                    if (
                        !isCurrentOperation(version)
                    ) {
                        return;
                    }

                    setOperationFeedback({
                        type: "success",

                        title: t("operationSuccessful"),

                        message: t(
                            "secureInventoryCleared"
                        )
                    });
                } catch (err) {
                    if (
                        isCurrentOperation(version)
                    ) {
                        setOperationFeedback({
                            type: "danger",

                            title: t("operationFailed"),

                            message:
                                err?.message ||
                                t(
                                    "secureStorageCleanupFailed"
                                )
                        });
                    }
                } finally {
                    operationRunning.current = false;

                    if (
                        isCurrentOperation(version)
                    ) {
                        setRemoving(false);
                    }
                }
            },
            [
                user,
                restricted,
                cache.clearData,
                cache.refresh,
                secureInventory.clearData,
                secureInventory.refresh,
                clearFilters,
                t
            ]
        );

    // ======================================
    // CONFIRM CACHE REMOVAL
    // ======================================

    const confirmClear = useCallback(
        () => {
            if (operationRunning.current) {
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
                        text: t("clearDownloadedInventory"),

                        style: "destructive",

                        onPress:
                            clearDownloadedInventory
                    }
                ]
            );
        },
        [
            clearDownloadedInventory,
            t
        ]
    );

    // ======================================
    // SECURITY SUMMARY
    // ======================================

    const renderSecuritySummary = () => (
        <DesignCard>
            <View style={styles.securityHeader}>
                <View style={styles.securityIcon}>
                    <Ionicons
                        name="shield-checkmark-outline"

                        size={30}

                        color={colors.green}

                        accessible={false}
                    />
                </View>

                <View style={styles.flex}>
                    <Text style={styles.cardTitle}>
                        {t("secureStorage")}
                    </Text>

                    <Text style={styles.description}>
                        AES-256-GCM
                    </Text>
                </View>

                <DesignStatusBadge
                    status={
                        cacheAvailable
                            ? "success"
                            : "unknown"
                    }

                    label={
                        cacheAvailable
                            ? t("encryptedInventory")
                            : t("noStoredInventory")
                    }
                />
            </View>

            <ThemedDivider/>

            <InfoRow
                label={t("storedRecords")}

                value={
                    formatNumber(
                        medicines.length
                    )
                }
            />

            <InfoRow
                label={t("storageUsed")}

                value={
                    information?.available
                        ? formatStorageSize(
                            information.storageBytes,
                            locale
                        )
                        : "—"
                }
            />

            <InfoRow
                label={t("lastUpdated")}

                value={
                    cacheAvailable &&
                    cache.cachedAt
                        ? formatDateTime(
                            cache.cachedAt
                        )
                        : "—"
                }
            />

            <InfoRow
                label={t("cacheValidity")}

                value={
                    t("cacheValidityDuration")
                }

                last
            />

            {cacheAvailable &&
                information?.available && (
                    <View style={styles.validityContainer}>
                        <ProgressIndicator
                            value={remainingPercentage}

                            maximum={100}

                            label={
                                t("cacheTimeRemaining")
                            }

                            description={
                                `${remainingHours}h ` +
                                `${remainingMinutes}m`
                            }

                            color={
                                remainingPercentage <= 20
                                    ? colors.orange
                                    : colors.green
                            }

                            showPercentage={false}
                        />
                    </View>
                )}

            <View style={styles.securityActions}>
                <DesignButton
                    title={t("secureStorage")}

                    icon="shield-outline"

                    trailingIcon="chevron-forward-outline"

                    variant="outline"

                    onPress={() =>
                        navigation.navigate(
                            "SecureStorage"
                        )
                    }
                />
            </View>
        </DesignCard>
    );

    // ======================================
    // DOWNLOAD CONTROLS
    // ======================================

    const renderDownloadControls = () => (
        <DesignCard
            title={t("offlineInventory")}

            icon="cloud-download-outline"
        >
            <Text style={styles.description}>
                {t("offlineInventoryNotice")}
            </Text>

            {!isOnline && (
                <InlineFeedback
                    type="warning"

                    message={
                        isOffline
                            ? t("connectionUnavailable")
                            : isServerUnavailable
                                ? t(
                                    "serverUnavailableDescription"
                                )
                                : t("loading")
                    }
                />
            )}

            <View style={styles.buttons}>
                <DesignButton
                    title={
                        cacheAvailable
                            ? t("refreshData")
                            : t("downloadInventory")
                    }

                    icon="cloud-download-outline"

                    loading={downloading}

                    loadingTitle={t("processing")}

                    disabled={
                        removing ||
                        !isOnline ||
                        restricted
                    }

                    onPress={downloadInventory}
                />

                <DesignButton
                    title={
                        t("clearDownloadedInventory")
                    }

                    icon="trash-outline"

                    variant="danger"

                    loading={removing}

                    disabled={
                        downloading ||
                        restricted ||
                        (
                            !cacheAvailable &&
                            !information?.available
                        )
                    }

                    onPress={confirmClear}
                />
            </View>

            {busy && (
                <ProgressIndicator
                    value={null}

                    label={t("processing")}

                    showPercentage={false}
                />
            )}
        </DesignCard>
    );

    // ======================================
    // LIST HEADER
    // ======================================

    const renderListHeader = () => (
        <View style={styles.listHeader}>
            <View style={styles.heading}>
                <Text
                    accessibilityRole="header"
                    style={styles.title}
                >
                    {t("offlineInventory")}
                </Text>

                <Text style={styles.description}>
                    {t("offlineReadOnlyAccessDescription")}
                </Text>
            </View>

            <InlineFeedback
                type="info"

                title={t("offlineReadOnlyAccess")}

                message={
                    t("offlineReadOnlyAccessDescription")
                }
            />

            {!!operationFeedback && (
                <InlineFeedback
                    type={operationFeedback.type}

                    title={operationFeedback.title}

                    message={operationFeedback.message}

                    onDismiss={() =>
                        setOperationFeedback(null)
                    }
                />
            )}

            {cache.expired && (
                <InlineFeedback
                    type="warning"

                    title={t("cacheExpired")}

                    message={
                        t("secureStorageUnavailableNotice")
                    }
                />
            )}

            {!!cache.error && !restricted && (
                <InlineFeedback
                    type="danger"

                    message={cache.error.message}
                />
            )}

            {renderSecuritySummary()}

            {renderDownloadControls()}

            {cacheAvailable && (
                <>
                    <OfflineInventoryBanner
                        cachedAt={cache.cachedAt}
                    />

                    <InventorySummary
                        total={
                            statistics.totalMedicines
                        }

                        normal={statistics.normal}

                        low={statistics.low}

                        critical={statistics.critical}

                        onSelect={setStatus}
                    />

                    <InventoryFilterBar
                        search={search}

                        onSearchChange={setSearch}

                        status={status}

                        onStatusChange={setStatus}

                        categories={categories}

                        category={category}

                        onCategoryChange={setCategory}
                    />

                    {filtersActive && (
                        <DesignButton
                            title={t("clearFilters")}

                            icon="close-circle-outline"

                            variant="ghost"

                            onPress={clearFilters}
                        />
                    )}

                    <View style={styles.resultsRow}>
                        <Text style={styles.resultsText}>
                            {formatNumber(
                                filteredMedicines.length
                            )}
                            {" "}
                            {t("medicines")}
                        </Text>

                        <DesignStatusBadge
                            status="info"

                            label={t("readOnly")}
                        />
                    </View>
                </>
            )}
        </View>
    );

    // ======================================
    // EMPTY STATE
    // ======================================

    const renderEmpty = () => {
        if (
            cache.loading &&
            !cacheAvailable
        ) {
            return <ListSkeleton count={4}/>;
        }

        if (busy) {
            return null;
        }

        if (!cacheAvailable) {
            return (
                <FeedbackState
                    type={
                        cache.error
                            ? "error"
                            : isOffline
                                ? "offline"
                                : "empty"
                    }

                    title={
                        cache.expired
                            ? t("cacheExpired")
                            : t("noStoredInventory")
                    }

                    message={
                        cache.error?.message ||
                        t("secureStorageUnavailableNotice")
                    }

                    actionLabel={
                        isOnline
                            ? t("downloadInventory")
                            : t("refreshData")
                    }

                    onAction={
                        isOnline
                            ? downloadInventory
                            : refreshCache
                    }
                />
            );
        }

        return (
            <FeedbackState
                type={
                    filtersActive
                        ? "search"
                        : "empty"
                }

                actionLabel={
                    filtersActive
                        ? t("clearFilters")
                        : t("refreshData")
                }

                onAction={
                    filtersActive
                        ? clearFilters
                        : refreshCache
                }
            />
        );
    };

    // ======================================
    // MAIN SCREEN
    // ======================================

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("offlineInventory")}

                navigation={navigation}
            />

            {restricted ? (
                <View style={styles.stateContainer}>
                    <FeedbackState
                        type={
                            cache.error?.status === 403 ||
                            secureInventory.error?.status === 403
                                ? "permission"
                                : "session"
                        }

                        actionLabel={t("back")}

                        onAction={() =>
                            navigation.goBack()
                        }
                    />
                </View>
            ) : (
                <FlatList
                    data={filteredMedicines}

                    keyExtractor={item =>
                        String(item.medicine_id)
                    }

                    renderItem={({ item }) => (
                        <MedicineCard
                            medicine={item}

                            onPress={() => {
                                if (
                                    !cacheAvailable ||
                                    busy
                                ) {
                                    return;
                                }

                                navigation.navigate(
                                    "OfflineMedicineDetails",
                                    {
                                        medicineId:
                                            item.medicine_id
                                    }
                                );
                            }}
                        />
                    )}

                    ListHeaderComponent={
                        renderListHeader()
                    }

                    ListEmptyComponent={
                        renderEmpty
                    }

                    contentContainerStyle={
                        styles.listContent
                    }

                    keyboardShouldPersistTaps="handled"

                    showsVerticalScrollIndicator={false}

                    initialNumToRender={8}

                    maxToRenderPerBatch={10}

                    windowSize={7}

                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}

                            onRefresh={refreshCache}

                            colors={[colors.blue]}

                            tintColor={colors.blue}
                        />
                    }
                />
            )}
        </ThemedScreen>
    );
}

// ==========================================
// STYLES
// ==========================================

function createStyles(colors, width) {
    return StyleSheet.create({
        listContent: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",

            paddingHorizontal:
                width < 360 ? 12 : 16,

            paddingTop: 16,
            paddingBottom: 32
        },

        listHeader: {
            gap: 16,
            marginBottom: 16
        },

        stateContainer: {
            flex: 1,
            padding: 16
        },

        heading: {
            gap: 7
        },

        title: {
            fontSize: 22,
            fontWeight: "800",
            color: colors.text
        },

        description: {
            fontSize: 13,
            lineHeight: 21,
            color: colors.muted
        },

        flex: {
            flex: 1,
            minWidth: 0
        },

        securityHeader: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12
        },

        securityIcon: {
            width: 54,
            height: 54,
            borderRadius: 16,
            backgroundColor: colors.greenLight,
            alignItems: "center",
            justifyContent: "center"
        },

        cardTitle: {
            fontSize: 16,
            fontWeight: "700",
            color: colors.text,
            marginBottom: 5
        },

        validityContainer: {
            marginTop: 18
        },

        securityActions: {
            marginTop: 16
        },

        buttons: {
            marginTop: 16,
            gap: 12
        },

        resultsRow: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10
        },

        resultsText: {
            fontSize: 14,
            fontWeight: "700",
            color: colors.text
        }
    });
}