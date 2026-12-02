import React, {
    useMemo,
    useCallback
} from "react";

import {
    View,
    Text,
    StyleSheet,
    RefreshControl,
    ScrollView
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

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
    getMedicineStock
} from "../api/api";

import useLiveMedicine from "../hooks/useLiveMedicine";

import useRefreshableData from "../hooks/useRefreshableData";

import DesignCard from "../components/DesignCard";

import DesignButton from "../components/DesignButton";

import DesignSection from "../components/DesignSection";

import DesignStatusBadge from "../components/DesignStatusBadge";

import ResponsiveGrid from "../components/ResponsiveGrid";

import FeedbackState from "../components/FeedbackState";

import InlineFeedback from "../components/InlineFeedback";

import {
    DetailsSkeleton
} from "../components/SkeletonLayouts";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedDivider,
    InfoRow
} from "../components/ThemedUI";

import {
    getMedicineQuantity,
    getStockStatusKey,
    getMedicineExpiryStatus
} from "../utils/medicineUtils";

// ==========================================
// MEDICINE DETAILS SCREEN
// ==========================================

export default function MedicineDetailsScreen({
    route,
    navigation
}) {
    const {
        colors,
        t,
        formatNumber,
        formatCalendarDate,
        formatDateTime,
        getToday,
        stockStatus
    } = usePreferences();

    const {
        isOffline,
        isServerUnavailable,
        refreshConnection
    } = useNetwork();

    const {
        syncVersion
    } = useSync();

    // ======================================
    // MEDICINE IDENTIFICATION
    // ======================================

    const medicineId = Number(
        route.params?.medicineId ??
        route.params?.medicine_id ??
        route.params?.medicine?.medicine_id
    );

    const validId =
        Number.isSafeInteger(medicineId) &&
        medicineId > 0;

    // ======================================
    // LIVE MEDICINE INFORMATION
    // ======================================

    const {
        medicine,
        removed,
        loading,
        refreshing,
        error,
        stale,
        lastUpdated,
        refresh
    } = useLiveMedicine(medicineId);

    // ======================================
    // LIVE STOCK INFORMATION
    // ======================================

    const stockLoader = useCallback(
        async () => {
            const result =
                await getMedicineStock(medicineId);

            return {
                medicineId,
                result
            };
        },
        [medicineId]
    );

    const stockRequest = useRefreshableData({
        loader: stockLoader,

        refreshVersion:
            `${medicineId}:${syncVersion}`,

        enabled:
            validId &&
            !!medicine &&
            !removed,

        requiresOnline: true
    });

    const stockData =
        stockRequest.data?.medicineId === medicineId
            ? stockRequest.data.result
            : null;

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    // ======================================
    // SECURITY AND ERROR STATES
    // ======================================

    const restricted =
        error?.authenticationError ||
        error?.status === 401 ||
        error?.status === 403 ||
        stockRequest.error?.authenticationError ||
        stockRequest.error?.status === 401 ||
        stockRequest.error?.status === 403;

    const busy =
        refreshing ||
        stockRequest.refreshing;

    const connectionUnavailable =
        isOffline ||
        isServerUnavailable;

    const previousData =
        !!medicine &&
        (
            stale ||
            !!error ||
            connectionUnavailable
        );

    // ======================================
    // REFRESH
    // ======================================

    const handleRefresh = useCallback(
        async () => {
            try {
                await refreshConnection();
            } finally {
                await Promise.allSettled([
                    refresh(),
                    stockRequest.refresh()
                ]);
            }
        },
        [
            refreshConnection,
            refresh,
            stockRequest.refresh
        ]
    );

    // ======================================
    // STOCK QUANTITY
    // ======================================

    const quantity = medicine
        ? getMedicineQuantity(
            stockData || medicine
        )
        : null;

    const stockKey =
        getStockStatusKey(quantity);

    const stock = stockKey === "unknown"
        ? {
            label: t("unknown"),
            color: colors.muted,
            background: colors.grayLight
        }
        : stockStatus(quantity);

    // ======================================
    // EXPIRY INFORMATION
    // ======================================

    const expiry = getMedicineExpiryStatus(
        medicine?.expiry_date,
        getToday()
    );

    const expiryDescription =
        expiry.days === null
            ? t("noExpiryInformation")
            : expiry.days < 0
                ? t("daysExpired", {
                    days: formatNumber(
                        Math.abs(expiry.days)
                    )
                })
                : expiry.days === 0
                    ? t("expiresToday")
                    : t("daysRemaining", {
                        days: formatNumber(
                            expiry.days
                        )
                    });

    // ======================================
    // STOCK RECORDS
    // ======================================

    const stockRecords = useMemo(
        () =>
            Array.isArray(stockData?.stocks)
                ? stockData.stocks
                : [],
        [stockData]
    );

    // ======================================
    // VALUE FORMATTING
    // ======================================

    const displayValue = value => {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "—";
        }

        return String(value);
    };

    const displayDate = value =>
        value
            ? formatCalendarDate(value)
            : "—";

    // ======================================
    // INFORMATION ROWS
    // ======================================

    const renderRows = rows => (
        <DesignCard>
            {rows.map(
                ([label, value], index) => (
                    <InfoRow
                        key={`${label}-${index}`}

                        label={t(label)}

                        value={displayValue(value)}

                        last={
                            index === rows.length - 1
                        }
                    />
                )
            )}
        </DesignCard>
    );

    // ======================================
    // MEDICINE PROFILE
    // ======================================

    const renderProfile = () => (
        <DesignCard>
            <View style={styles.profile}>
                <View style={styles.profileIcon}>
                    <Ionicons
                        name="medkit-outline"

                        size={42}

                        color={colors.blue}

                        accessible={false}
                    />
                </View>

                <Text
                    accessibilityRole="header"
                    style={styles.name}
                >
                    {medicine.medicine_name}
                </Text>

                <Text style={styles.category}>
                    {medicine.category_name ||
                        t("uncategorised")}
                </Text>

                {!!medicine.generic_name && (
                    <Text style={styles.generic}>
                        {medicine.generic_name}
                    </Text>
                )}

                <DesignStatusBadge
                    status={stockKey}

                    quantity={quantity}

                    label={stock.label}
                />
            </View>
        </DesignCard>
    );

    // ======================================
    // STOCK OVERVIEW
    // ======================================

    const renderStockOverview = () => (
        <DesignSection
            title={t("stockOverview")}
            icon="cube-outline"
        >
            <ResponsiveGrid
                columns={2}
                maxColumns={2}
                gap={12}
            >
                <DesignCard>
                    <View style={styles.metric}>
                        <Ionicons
                            name="cube-outline"
                            size={28}
                            color={stock.color}
                        />

                        <Text
                            style={[
                                styles.metricValue,
                                {
                                    color: stock.color
                                }
                            ]}
                        >
                            {quantity === null
                                ? "—"
                                : formatNumber(quantity)}
                        </Text>

                        <Text style={styles.metricLabel}>
                            {t("availableStock")}
                        </Text>

                        <Text style={styles.metricLabel}>
                            {t("units")}
                        </Text>
                    </View>
                </DesignCard>

                <DesignCard>
                    <View style={styles.metric}>
                        <Ionicons
                            name="layers-outline"
                            size={28}
                            color={colors.blue}
                        />

                        <Text style={styles.metricValue}>
                            {stockData
                                ? formatNumber(
                                    stockRecords.length
                                )
                                : "—"}
                        </Text>

                        <Text style={styles.metricLabel}>
                            {t("stockRecords")}
                        </Text>
                    </View>
                </DesignCard>
            </ResponsiveGrid>

            {stockRequest.loading &&
                !stockData && (
                    <DetailsSkeleton rows={2}/>
                )}

            {!!stockRequest.error && (
                <InlineFeedback
                    type="warning"

                    message={
                        stockRequest.error.message ||
                        t("operationFailedDescription")
                    }
                />
            )}

            {stockKey === "critical" && (
                <InlineFeedback
                    type="danger"

                    title={t("critical")}

                    message={
                        `${t("availableStock")}: ` +
                        formatNumber(quantity) +
                        ` ${t("units")}`
                    }
                />
            )}

            {stockKey === "low" && (
                <InlineFeedback
                    type="warning"

                    title={t("low")}

                    message={
                        `${t("availableStock")}: ` +
                        formatNumber(quantity) +
                        ` ${t("units")}`
                    }
                />
            )}
        </DesignSection>
    );

    // ======================================
    // MEDICINE INFORMATION
    // ======================================

    const renderMedicineInformation = () => (
        <DesignSection
            title={t("medicineDetails")}
            icon="medical-outline"
        >
            {renderRows([
                [
                    "medicineName",
                    medicine.medicine_name
                ],
                [
                    "genericName",
                    medicine.generic_name
                ],
                [
                    "brandName",
                    medicine.brand_name
                ],
                [
                    "category",
                    medicine.category_name
                ],
                [
                    "strength",
                    medicine.strength
                ],
                [
                    "dosage",
                    medicine.dosage
                ],
                [
                    "dosageForm",
                    medicine.dosage_form
                ],
                [
                    "barcode",
                    medicine.barcode
                ],
                [
                    "sku",
                    medicine.sku
                ]
            ])}
        </DesignSection>
    );

    // ======================================
    // SUPPLIER AND LOCATION
    // ======================================

    const renderSupplierInformation = () => (
        <DesignSection
            title={t("supplier")}
            icon="business-outline"
        >
            {renderRows([
                [
                    "supplier",
                    medicine.supplier_name
                ],
                [
                    "location",
                    medicine.location_name
                ]
            ])}

            {!!medicine.supplier_id && (
                <DesignButton
                    title={t("supplierDetails")}

                    icon="business-outline"

                    trailingIcon="chevron-forward-outline"

                    variant="outline"

                    onPress={() =>
                        navigation.navigate(
                            "SupplierDetails",
                            {
                                supplierId:
                                    medicine.supplier_id,

                                supplier: {
                                    supplier_id:
                                        medicine.supplier_id,

                                    supplier_name:
                                        medicine.supplier_name
                                }
                            }
                        )
                    }
                />
            )}
        </DesignSection>
    );

    // ======================================
    // BATCH AND EXPIRY INFORMATION
    // ======================================

    const renderExpiryInformation = () => (
        <DesignSection
            title={t("expiryInformation")}
            icon="calendar-outline"
        >
            <DesignCard>
                <View style={styles.expiryHeader}>
                    <View
                        style={[
                            styles.expiryIcon,
                            {
                                backgroundColor:
                                    expiry.type === "danger"
                                        ? colors.redLight
                                        : expiry.type === "warning"
                                            ? colors.orangeLight
                                            : colors.blueLight
                            }
                        ]}
                    >
                        <Ionicons
                            name="calendar-outline"

                            size={26}

                            color={
                                expiry.type === "danger"
                                    ? colors.red
                                    : expiry.type === "warning"
                                        ? colors.orange
                                        : colors.blue
                            }
                        />
                    </View>

                    <View style={styles.flex}>
                        <Text style={styles.label}>
                            {t("expiryDate")}
                        </Text>

                        <Text style={styles.expiryDate}>
                            {displayDate(
                                medicine.expiry_date
                            )}
                        </Text>
                    </View>
                </View>

                <ThemedDivider/>

                <InfoRow
                    label={t("batchNumber")}

                    value={displayValue(
                        medicine.batch_number
                    )}
                />

                <InfoRow
                    label={t("status")}

                    value={t(expiry.key)}

                    last
                />

                <View style={styles.expiryDescription}>
                    <DesignStatusBadge
                        status={
                            expiry.type === "danger"
                                ? "danger"
                                : expiry.type === "warning"
                                    ? "warning"
                                    : expiry.type === "success"
                                        ? "success"
                                        : "unknown"
                        }

                        label={expiryDescription}
                    />
                </View>
            </DesignCard>

            {expiry.days !== null &&
                expiry.days <= 30 && (
                    <InlineFeedback
                        type={
                            expiry.days <= 0
                                ? "danger"
                                : "warning"
                        }

                        title={t(expiry.key)}

                        message={expiryDescription}
                    />
                )}
        </DesignSection>
    );

    // ======================================
    // DETAILED STOCK RECORDS
    // ======================================

    const renderStockRecords = () => {
        if (!stockData) {
            return null;
        }

        return (
            <DesignSection
                title={t("stockRecords")}

                subtitle={
                    formatNumber(stockRecords.length)
                }

                icon="layers-outline"
            >
                {stockRecords.length === 0 ? (
                    <FeedbackState
                        type="empty"
                        compact
                    />
                ) : (
                    stockRecords.map((record, index) => {
                        const recordQuantity =
                            getMedicineQuantity(record);

                        const recordExpiry =
                            getMedicineExpiryStatus(
                                record.expiry_date,
                                getToday()
                            );

                        return (
                            <DesignCard
                                key={
                                    String(
                                        record.stock_id ??
                                        record.medicine_stock_id ??
                                        record.batch_id ??
                                        "stock"
                                    ) + `-${index}`
                                }
                            >
                                <View style={styles.recordHeader}>
                                    <View style={styles.flex}>
                                        <Text style={styles.recordTitle}>
                                            {record.batch_number ||
                                                t("batchNumber")}
                                        </Text>

                                        <Text style={styles.label}>
                                            {record.location_name ||
                                                medicine.location_name ||
                                                "—"}
                                        </Text>
                                    </View>

                                    <DesignStatusBadge
                                        quantity={recordQuantity}
                                    />
                                </View>

                                <ThemedDivider/>

                                <InfoRow
                                    label={t("availableStock")}

                                    value={
                                        recordQuantity === null
                                            ? "—"
                                            : formatNumber(
                                                recordQuantity
                                            )
                                    }
                                />

                                <InfoRow
                                    label={t("expiryDate")}

                                    value={displayDate(
                                        record.expiry_date
                                    )}
                                />

                                <InfoRow
                                    label={t("status")}

                                    value={t(recordExpiry.key)}

                                    last
                                />
                            </DesignCard>
                        );
                    })
                )}
            </DesignSection>
        );
    };

    // ======================================
    // SCREEN CONTENT
    // ======================================

    const renderContent = () => {
        if (restricted) {
            const accessError =
                error?.status === 403 ||
                stockRequest.error?.status === 403;

            return (
                <FeedbackState
                    type={
                        accessError
                            ? "permission"
                            : "session"
                    }

                    actionLabel={t("back")}

                    onAction={() =>
                        navigation.goBack()
                    }
                />
            );
        }

        if (!validId || removed) {
            return (
                <FeedbackState
                    type="empty"

                    title={t("medicineUnavailable")}

                    actionLabel={t("back")}

                    onAction={() =>
                        navigation.goBack()
                    }
                />
            );
        }

        if (loading && !medicine) {
            return <DetailsSkeleton rows={7}/>;
        }

        if (!medicine) {
            return (
                <FeedbackState
                    type={
                        isOffline
                            ? "offline"
                            : isServerUnavailable
                                ? "server"
                                : "error"
                    }

                    message={error?.message}

                    actionLabel={t("tryAgain")}

                    onAction={handleRefresh}

                    loading={busy}

                    secondaryActionLabel={
                        connectionUnavailable
                            ? t("offlineInventory")
                            : t("back")
                    }

                    onSecondaryAction={() => {
                        if (connectionUnavailable) {
                            navigation.navigate(
                                "OfflineInventory"
                            );
                        } else {
                            navigation.goBack();
                        }
                    }}
                />
            );
        }

        return (
            <>
                {previousData && (
                    <InlineFeedback
                        type="warning"

                        title={t("showingPreviousData")}

                        message={
                            error?.message ||
                            t("staleDataDescription")
                        }
                    />
                )}

                {renderProfile()}

                {renderStockOverview()}

                {renderMedicineInformation()}

                {renderSupplierInformation()}

                {renderExpiryInformation()}

                {renderStockRecords()}

                {!!lastUpdated && (
                    <Text style={styles.updatedText}>
                        {t("lastUpdated")}:{" "}
                        {formatDateTime(lastUpdated)}
                    </Text>
                )}

                <DesignButton
                    title={t("refreshData")}

                    icon="refresh-outline"

                    variant="outline"

                    loading={busy}

                    onPress={handleRefresh}
                />
            </>
        );
    };

    // ======================================
    // MAIN SCREEN
    // ======================================

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("medicineDetails")}

                navigation={navigation}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}

                contentContainerStyle={
                    styles.scrollContent
                }

                refreshControl={
                    <RefreshControl
                        refreshing={busy}

                        onRefresh={handleRefresh}

                        colors={[colors.blue]}

                        tintColor={colors.blue}
                    />
                }
            >
                <View style={styles.content}>
                    {renderContent()}
                </View>
            </ScrollView>
        </ThemedScreen>
    );
}

// ==========================================
// STYLES
// ==========================================

function createStyles(colors) {
    return StyleSheet.create({
        scrollContent: {
            flexGrow: 1,
            padding: 16,
            paddingBottom: 32
        },

        content: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            gap: 16
        },

        flex: {
            flex: 1,
            minWidth: 0
        },

        profile: {
            alignItems: "center",
            paddingVertical: 18,
            gap: 12
        },

        profileIcon: {
            width: 82,
            height: 82,
            borderRadius: 22,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        name: {
            fontSize: 24,
            fontWeight: "800",
            color: colors.text,
            textAlign: "center"
        },

        category: {
            fontSize: 14,
            fontWeight: "600",
            color: colors.blue,
            textAlign: "center"
        },

        generic: {
            fontSize: 13,
            color: colors.muted,
            textAlign: "center",
            lineHeight: 20
        },

        metric: {
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
            gap: 9
        },

        metricValue: {
            fontSize: 30,
            fontWeight: "800",
            color: colors.text,
            textAlign: "center"
        },

        metricLabel: {
            fontSize: 12,
            color: colors.muted,
            textAlign: "center",
            lineHeight: 18
        },

        label: {
            fontSize: 12,
            color: colors.muted,
            lineHeight: 19
        },

        expiryHeader: {
            flexDirection: "row",
            alignItems: "center",
            gap: 13
        },

        expiryIcon: {
            width: 52,
            height: 52,
            borderRadius: 14,
            alignItems: "center",
            justifyContent: "center"
        },

        expiryDate: {
            fontSize: 18,
            fontWeight: "700",
            color: colors.text,
            marginTop: 5
        },

        expiryDescription: {
            marginTop: 14
        },

        recordHeader: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10
        },

        recordTitle: {
            fontSize: 15,
            fontWeight: "700",
            color: colors.text,
            marginBottom: 4
        },

        updatedText: {
            fontSize: 11,
            color: colors.muted,
            textAlign: "center",
            lineHeight: 18
        }
    });
}