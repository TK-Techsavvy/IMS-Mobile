import React, {
    useState,
    useMemo,
    useEffect,
    useCallback
} from "react";

import {
    View,
    Text,
    FlatList,
    RefreshControl,
    Pressable,
    StyleSheet,
    useWindowDimensions
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useNetwork
} from "../context/NetworkContext";

import useLiveInventory from "../hooks/useLiveInventory";

import MedicineCard from "../components/MedicineCard";

import InventorySummary from "../components/InventorySummary";

import InventoryFilterBar from "../components/InventoryFilterBar";

import AccessibleIconButton from "../components/AccessibleIconButton";

import FeedbackState from "../components/FeedbackState";

import InlineFeedback from "../components/InlineFeedback";

import DesignButton from "../components/DesignButton";

import {
    ListSkeleton
} from "../components/SkeletonLayouts";

import {
    ThemedScreen,
    ThemedHeader
} from "../components/ThemedUI";

import {
    filterMedicines,
    getMedicineExpiryStatus,
    getMedicineQuantity,
    getStockStatusKey
} from "../utils/medicineUtils";

const VALID_FILTERS = [
    "all",
    "normal",
    "low",
    "critical",
    "expired",
    "expiringSoon",
    "requiresAttention"
];

export default function MedicinesScreen({
    navigation,
    route
}) {
    const {
        colors,
        t,
        formatNumber,
        formatDateTime,
        getToday
    } = usePreferences();

    const {
        isOffline,
        isServerUnavailable,
        refreshConnection
    } = useNetwork();

    const {
        medicines,
        statistics,
        categories,
        loading,
        refreshing,
        error,
        stale,
        lastUpdated,
        refresh
    } = useLiveInventory();

    const { width } = useWindowDimensions();

    const [search, setSearch] = useState("");

    const [status, setStatus] = useState("all");

    const [category, setCategory] = useState(null);

    const [manualRefreshing, setManualRefreshing] =
        useState(false);

    const styles = useMemo(
        () => createStyles(colors, width),
        [colors, width]
    );

    // ======================================
    // DASHBOARD NAVIGATION FILTERS
    // ======================================

    useEffect(() => {
        const requestedFilter =
            route.params?.status ??
            route.params?.filter ??
            route.params?.stockFilter;

        if (VALID_FILTERS.includes(requestedFilter)) {
            setStatus(requestedFilter);
        }

        if (typeof route.params?.search === "string") {
            setSearch(route.params.search);
        }
    }, [
        route.params?.status,
        route.params?.filter,
        route.params?.stockFilter,
        route.params?.search
    ]);

    // ======================================
    // FILTERING
    // ======================================

    const filteredMedicines = useMemo(() => {
        const expiryFilter = [
            "expired",
            "expiringSoon",
            "requiresAttention"
        ].includes(status);

        const records = filterMedicines(
            medicines,
            {
                search,
                status: expiryFilter
                    ? "all"
                    : status,
                category
            }
        );

        if (!expiryFilter) {
            return records;
        }

        const today = getToday();

        return records.filter(medicine => {
            const expiry = getMedicineExpiryStatus(
                medicine.expiry_date,
                today
            );

            const stock = getStockStatusKey(
                getMedicineQuantity(medicine)
            );

            if (status === "expired") {
                return expiry.days !== null &&
                    expiry.days < 0;
            }

            if (status === "expiringSoon") {
                return expiry.days !== null &&
                    expiry.days >= 0 &&
                    expiry.days <= 30;
            }

            return (
                stock === "critical" ||
                stock === "low" ||
                (
                    expiry.days !== null &&
                    expiry.days <= 30
                )
            );
        });
    }, [
        medicines,
        search,
        status,
        category,
        getToday
    ]);

    const filtersActive =
        search.trim() !== "" ||
        status !== "all" ||
        category !== null;

    const clearFilters = () => {
        setSearch("");
        setStatus("all");
        setCategory(null);
    };

    // ======================================
    // REFRESH
    // ======================================

    const handleRefresh = useCallback(async () => {
        if (manualRefreshing) {
            return;
        }

        setManualRefreshing(true);

        try {
            await refreshConnection();

            await refresh();
        } finally {
            setManualRefreshing(false);
        }
    }, [
        manualRefreshing,
        refreshConnection,
        refresh
    ]);

    const busy =
        refreshing || manualRefreshing;

    const restricted =
        error?.authenticationError ||
        error?.status === 401 ||
        error?.status === 403;

    const errorType =
        error?.status === 403
            ? "permission"
            : restricted
                ? "session"
                : isOffline
                    ? "offline"
                    : isServerUnavailable
                        ? "server"
                        : "error";

    // ======================================
    // EXPIRY FILTERS
    // ======================================

    const renderExpiryFilters = () => (
        <View style={styles.expiryFilters}>
            {[
                ["expired", "expired"],
                ["expiringSoon", "expiringSoon"],
                ["requiresAttention", "requiresAttention"]
            ].map(([key, label]) => {
                const selected = status === key;

                return (
                    <Pressable
                        key={key}

                        accessibilityRole="button"

                        accessibilityState={{
                            selected
                        }}

                        onPress={() =>
                            setStatus(
                                selected ? "all" : key
                            )
                        }

                        style={[
                            styles.filterChip,
                            {
                                backgroundColor: selected
                                    ? colors.button
                                    : colors.surface,

                                borderColor: selected
                                    ? colors.button
                                    : colors.border
                            }
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                {
                                    color: selected
                                        ? colors.buttonText
                                        : colors.text
                                }
                            ]}
                        >
                            {t(label)}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );

    // ======================================
    // LIST HEADER
    // ======================================

    const renderListHeader = () => (
        <View style={styles.listHeader}>
            <View style={styles.headingRow}>
                <View style={styles.headingContent}>
                    <Text
                        accessibilityRole="header"
                        style={styles.heading}
                    >
                        {t("inventoryOverview")}
                    </Text>

                    <Text style={styles.description}>
                        {t("medicines")}
                    </Text>
                </View>

                <AccessibleIconButton
                    icon="scan-outline"

                    label={t("scanBarcode")}

                    onPress={() =>
                        navigation.navigate(
                            "BarcodeScanner"
                        )
                    }
                />
            </View>

            {(stale || error) &&
                medicines.length > 0 && (
                    <InlineFeedback
                        type="warning"

                        title={t("showingPreviousData")}

                        message={
                            error?.message ||
                            t("staleDataDescription")
                        }
                    />
                )}

            <InventorySummary
                total={statistics.totalMedicines}

                normal={statistics.normal}

                low={statistics.low}

                critical={statistics.critical}

                onSelect={setStatus}
            />

            <View style={styles.stockTotal}>
                <Ionicons
                    name="cube-outline"
                    size={24}
                    color={colors.blue}
                />

                <View style={styles.headingContent}>
                    <Text style={styles.description}>
                        {t("totalStock")}
                    </Text>

                    <Text style={styles.stockValue}>
                        {formatNumber(
                            statistics.totalStock
                        )}
                    </Text>
                </View>
            </View>

            <InventoryFilterBar
                search={search}

                onSearchChange={setSearch}

                status={status}

                onStatusChange={setStatus}

                categories={categories}

                category={category}

                onCategoryChange={setCategory}
            />

            {renderExpiryFilters()}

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

                <AccessibleIconButton
                    icon="refresh-outline"

                    label={t("refreshData")}

                    loading={busy}

                    onPress={handleRefresh}
                />
            </View>

            {!!lastUpdated && (
                <Text style={styles.updatedText}>
                    {t("lastUpdated")}:{" "}
                    {formatDateTime(lastUpdated)}
                </Text>
            )}
        </View>
    );

    // ======================================
    // EMPTY AND ERROR STATES
    // ======================================

    const renderEmpty = () => (
        <FeedbackState
            type={
                filtersActive
                    ? "search"
                    : "empty"
            }

            title={
                filtersActive
                    ? t("noSearchResults")
                    : t("noRecordsAvailable")
            }

            actionLabel={
                filtersActive
                    ? t("clearFilters")
                    : t("refreshData")
            }

            onAction={
                filtersActive
                    ? clearFilters
                    : handleRefresh
            }
        />
    );

    // ======================================
    // MAIN SCREEN
    // ======================================

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("medicines")}

                navigation={navigation}

                onRefresh={handleRefresh}

                refreshing={busy}
            />

            {restricted ? (
                <View style={styles.stateContainer}>
                    <FeedbackState
                        type={errorType}
                        message={error?.message}
                    />
                </View>
            ) : loading && medicines.length === 0 ? (
                <View style={styles.stateContainer}>
                    <ListSkeleton count={5}/>
                </View>
            ) : error && medicines.length === 0 ? (
                <View style={styles.stateContainer}>
                    <FeedbackState
                        type={errorType}

                        message={error.message}

                        actionLabel={t("tryAgain")}

                        onAction={handleRefresh}

                        loading={busy}

                        secondaryActionLabel={
                            isOffline ||
                            isServerUnavailable
                                ? t("offlineInventory")
                                : undefined
                        }

                        onSecondaryAction={
                            isOffline ||
                            isServerUnavailable
                                ? () =>
                                    navigation.navigate(
                                        "OfflineInventory"
                                    )
                                : undefined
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

                            onPress={() =>
                                navigation.navigate(
                                    "MedicineDetails",
                                    {
                                        medicine: item,
                                        medicineId:
                                            item.medicine_id
                                    }
                                )
                            }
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
                            refreshing={busy}

                            onRefresh={handleRefresh}

                            colors={[colors.blue]}

                            tintColor={colors.blue}
                        />
                    }
                />
            )}
        </ThemedScreen>
    );
}

function createStyles(colors, width) {
    return StyleSheet.create({
        listContent: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            paddingHorizontal:
                width < 360 ? 12 : 16,
            paddingVertical: 16,
            paddingBottom: 32
        },

        listHeader: {
            gap: 16,
            marginBottom: 16
        },

        stateContainer: {
            flex: 1,
            padding: 16,
            width: "100%",
            maxWidth: 960,
            alignSelf: "center"
        },

        headingRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12
        },

        headingContent: {
            flex: 1,
            minWidth: 0,
            gap: 4
        },

        heading: {
            color: colors.text,
            fontSize: 20,
            fontWeight: "800"
        },

        description: {
            color: colors.muted,
            fontSize: 13,
            lineHeight: 20
        },

        stockTotal: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 16,
            gap: 14
        },

        stockValue: {
            color: colors.text,
            fontSize: 25,
            fontWeight: "800"
        },

        expiryFilters: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8
        },

        filterChip: {
            minHeight: 48,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 24,
            borderWidth: 1,
            justifyContent: "center"
        },

        filterText: {
            fontSize: 12,
            fontWeight: "600"
        },

        resultsRow: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10
        },

        resultsText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "700"
        },

        updatedText: {
            color: colors.muted,
            fontSize: 11,
            lineHeight: 18
        }
    });
}