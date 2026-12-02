import React, {
    useState,
    useCallback,
    useMemo,
    useRef
} from "react";

import {
    View,
    Text,
    StyleSheet,
    FlatList,
    RefreshControl,
    Linking,
    Alert
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getSupplierById,
    getSupplierMedicines
} from "../api/api";

import useAppTheme from "../hooks/useAppTheme";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedCard,
    ThemedIcon,
    ThemedButton,
    ThemedBanner,
    SectionTitle,
    InfoRow,
    LoadingState,
    EmptyState,
    ErrorState
} from "../components/ThemedUI";

import MedicineCard from "../components/MedicineCard";

import {
    formatSupplierLocation,
    formatSupplierAddress,
    normaliseSupplierPhone,
    normaliseSupplierEmail,
    getSupplierStatistics,
    isValidSupplier
} from "../utils/supplierUtils";

// ==========================================
// INVENTORY STATISTICS CARD
// ==========================================

function SupplierStat({
    label,
    value,
    icon,
    type
}) {
    const {
        styles,
        formatNumber,
        statusColors
    } = useAppTheme(createStyles);

    const palette = statusColors(type);

    return (
        <View style={styles.statCard}>
            <ThemedIcon
                name={icon}
                type={type}
                size={20}
                boxSize={36}
            />

            <Text style={[
                styles.statValue,
                {
                    color: palette.color
                }
            ]}>
                {formatNumber(value)}
            </Text>

            <Text style={styles.statLabel}>
                {label}
            </Text>
        </View>
    );
}

// ==========================================
// SUPPLIER DETAILS SCREEN
// ==========================================

export default function SupplierDetailsScreen({
    route,
    navigation
}) {
    const supplierId =
        route.params?.supplierId;

    const {
        colors,
        styles,
        t,
        formatNumber,
        formatDateTime
    } = useAppTheme(createStyles);

    const [supplier, setSupplier] =
        useState(null);

    const [medicines, setMedicines] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState("");

    const [medicineError, setMedicineError] =
        useState("");

    const [lastUpdated, setLastUpdated] =
        useState(null);

    const requestVersion = useRef(0);

    // ======================================
    // LOAD SUPPLIER DETAILS
    // ======================================

    const loadDetails = useCallback(
        async (showRefresh = false) => {
            const version =
                ++requestVersion.current;

            if (showRefresh) {
                setRefreshing(true);
            }

            setError("");
            setMedicineError("");

            try {
                if (
                    supplierId === null ||
                    supplierId === undefined
                ) {
                    throw new Error(
                        "missingSupplierId"
                    );
                }

                const [
                    supplierResult,
                    medicineResult
                ] = await Promise.allSettled([
                    getSupplierById(supplierId),
                    getSupplierMedicines(supplierId)
                ]);

                // Ignore an older request if
                // a newer request has started.
                if (
                    version !==
                    requestVersion.current
                ) {
                    return;
                }

                if (
                    supplierResult.status ===
                    "rejected"
                ) {
                    throw supplierResult.reason;
                }

                if (
                    !isValidSupplier(
                        supplierResult.value
                    )
                ) {
                    throw new Error(
                        "invalidSupplierResponse"
                    );
                }

                setSupplier(
                    supplierResult.value
                );

                // Associated medicines may fail
                // independently of supplier data.
                if (
                    medicineResult.status ===
                    "fulfilled" &&
                    Array.isArray(
                        medicineResult.value
                    )
                ) {
                    setMedicines(
                        medicineResult.value
                    );

                } else {
                    setMedicines([]);

                    setMedicineError(
                        "supplierMedicinesError"
                    );
                }

                setLastUpdated(
                    new Date().toISOString()
                );

            } catch (err) {
                if (
                    version ===
                    requestVersion.current
                ) {
                    setError(
                        err.message ||
                        "supplierUnavailable"
                    );
                }

            } finally {
                if (
                    version ===
                    requestVersion.current
                ) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        },
        [supplierId]
    );

    // ======================================
    // REFRESH ON SCREEN FOCUS
    // ======================================

    useFocusEffect(
        useCallback(() => {
            setSupplier(null);
            setMedicines([]);
            setLoading(true);
            setRefreshing(false);
            setLastUpdated(null);

            loadDetails();

            return () => {
                requestVersion.current += 1;
            };
        }, [loadDetails])
    );

    const refresh = useCallback(
        () => loadDetails(true),
        [loadDetails]
    );

    // ======================================
    // CALL SUPPLIER
    // ======================================

    const callSupplier = async () => {
        if (!supplier?.phone) {
            Alert.alert(
                t("notAvailable"),
                t("noPhoneNumber")
            );

            return;
        }

        const phone =
            normaliseSupplierPhone(
                supplier.phone
            );

        if (!phone) {
            Alert.alert(
                t("error"),
                t("invalidPhoneNumber")
            );

            return;
        }

        try {
            await Linking.openURL(
                `tel:${phone}`
            );

        } catch {
            Alert.alert(
                t("error"),
                t("phoneApplicationError")
            );
        }
    };

    // ======================================
    // EMAIL SUPPLIER
    // ======================================

    const emailSupplier = async () => {
        if (!supplier?.email) {
            Alert.alert(
                t("notAvailable"),
                t("noEmailAddress")
            );

            return;
        }

        const email =
            normaliseSupplierEmail(
                supplier.email
            );

        if (!email) {
            Alert.alert(
                t("error"),
                t("invalidSupplierEmail")
            );

            return;
        }

        try {
            const encodedEmail =
                encodeURIComponent(email)
                    .replace(/%40/g, "@");

            await Linking.openURL(
                `mailto:${encodedEmail}`
            );

        } catch {
            Alert.alert(
                t("error"),
                t("emailApplicationError")
            );
        }
    };

    // ======================================
    // INVENTORY STATISTICS
    // ======================================

    const statistics = useMemo(
        () => getSupplierStatistics(
            medicines
        ),
        [medicines]
    );

    // ======================================
    // ASSOCIATED MEDICINE CARD
    // ======================================

    const renderMedicine = ({ item }) => (
        <MedicineCard
            medicine={item}
            onPress={() =>
                navigation.navigate(
                    "MedicineDetails",
                    {
                        medicine: item
                    }
                )
            }
        />
    );

    // ======================================
    // SUPPLIER DETAILS HEADER
    // ======================================

    const renderDetailsHeader = () => {
        if (!supplier) {
            return null;
        }

        return (
            <View>

                {/* REFRESH ERROR */}

                {!!error && (
                    <ErrorState
                        message={t(error)}
                        onRetry={refresh}
                    />
                )}

                {/* SUPPLIER PROFILE */}

                <ThemedCard>
                    <View style={styles.profile}>
                        <ThemedIcon
                            name="business-outline"
                            size={43}
                            boxSize={82}
                        />

                        <Text style={styles.name}>
                            {supplier.supplier_name ||
                                t("notAvailable")}
                        </Text>

                        <Text style={styles.supplierId}>
                            {t("supplierId")}:{" "}
                            {supplier.supplier_id}
                        </Text>

                        <Text style={styles.location}>
                            {
                                formatSupplierLocation(
                                    supplier
                                ) ||
                                t("locationUnavailable")
                            }
                        </Text>
                    </View>

                    {/* CONTACT ACTIONS */}

                    <View style={styles.actionRow}>
                        <ThemedButton
                            title={t("callSupplier")}
                            icon="call-outline"
                            onPress={callSupplier}
                            disabled={
                                !supplier.phone
                            }
                            style={
                                styles.contactButton
                            }
                        />

                        <ThemedButton
                            title={t("emailSupplier")}
                            icon="mail-outline"
                            variant="outline"
                            onPress={emailSupplier}
                            disabled={
                                !supplier.email
                            }
                            style={
                                styles.contactButton
                            }
                        />
                    </View>
                </ThemedCard>

                {/* LAST UPDATED */}

                {!!lastUpdated && (
                    <Text style={styles.updated}>
                        {t("lastUpdated")}:{" "}
                        {formatDateTime(lastUpdated)}
                    </Text>
                )}

                {/* INVENTORY STATISTICS */}

                <SectionTitle
                    title={t("inventoryStatistics")}
                />

                {medicineError ? (
                    <ThemedBanner
                        type="warning"
                        message={
                            t(medicineError)
                        }
                    />
                ) : (
                    <>
                        <View style={styles.statsGrid}>
                            <SupplierStat
                                label={
                                    t("totalMedicines")
                                }
                                value={
                                    statistics.totalMedicines
                                }
                                icon="medkit-outline"
                                type="info"
                            />

                            <SupplierStat
                                label={t("totalStock")}
                                value={
                                    statistics.totalStock
                                }
                                icon="cube-outline"
                                type="success"
                            />

                            <SupplierStat
                                label={t("lowStock")}
                                value={statistics.low}
                                icon="warning-outline"
                                type="warning"
                            />

                            <SupplierStat
                                label={
                                    t("criticalStock")
                                }
                                value={
                                    statistics.critical
                                }
                                icon="alert-circle-outline"
                                type="danger"
                            />
                        </View>

                        {/* STOCK REQUIRING ATTENTION */}

                        <ThemedCard>
                            <View style={styles.attentionRow}>
                                <ThemedIcon
                                    name="alert-circle-outline"
                                    type={
                                        statistics
                                            .requiresAttention > 0
                                            ? "warning"
                                            : "success"
                                    }
                                    size={24}
                                    boxSize={45}
                                />

                                <View style={{ flex: 1 }}>
                                    <Text style={
                                        styles.attentionTitle
                                    }>
                                        {
                                            t(
                                                "requiresAttention"
                                            )
                                        }
                                    </Text>

                                    <Text style={
                                        styles.attentionSubtitle
                                    }>
                                        {
                                            t(
                                                "lowAndCriticalStock"
                                            )
                                        }
                                    </Text>
                                </View>

                                <Text style={
                                    styles.attentionValue
                                }>
                                    {
                                        formatNumber(
                                            statistics
                                                .requiresAttention
                                        )
                                    }
                                </Text>
                            </View>
                        </ThemedCard>

                        <ThemedBanner
                            type="info"
                            message={
                                t("supplierStatisticsNotice")
                            }
                        />
                    </>
                )}

                {/* CONTACT INFORMATION */}

                <SectionTitle
                    title={t("contactInformation")}
                />

                <ThemedCard>
                    <InfoRow
                        label={t("contactPerson")}
                        value={
                            supplier.contact_person
                        }
                        icon="person-outline"
                    />

                    <InfoRow
                        label={t("phoneNumber")}
                        value={supplier.phone}
                        icon="call-outline"
                    />

                    <InfoRow
                        label={t("emailAddress")}
                        value={supplier.email}
                        icon="mail-outline"
                        last
                    />
                </ThemedCard>

                {/* ADDRESS INFORMATION */}

                <SectionTitle
                    title={t("addressInformation")}
                />

                <ThemedCard>
                    <InfoRow
                        label={t("address")}
                        value={supplier.address}
                        icon="location-outline"
                    />

                    <InfoRow
                        label={t("city")}
                        value={supplier.city}
                        icon="business-outline"
                    />

                    <InfoRow
                        label={t("province")}
                        value={supplier.province}
                        icon="map-outline"
                    />

                    <InfoRow
                        label={t("postalCode")}
                        value={supplier.postal_code}
                        icon="mail-outline"
                        last
                    />

                    {!!formatSupplierAddress(
                        supplier
                    ) && (
                        <View style={styles.addressBox}>
                            <Text style={
                                styles.addressText
                            }>
                                {
                                    formatSupplierAddress(
                                        supplier
                                    )
                                }
                            </Text>
                        </View>
                    )}
                </ThemedCard>

                {/* ASSOCIATED MEDICINES */}

                <SectionTitle
                    title={
                        medicineError
                            ? t("associatedMedicines")
                            : `${t("associatedMedicines")} (${formatNumber(medicines.length)})`
                    }
                />

            </View>
        );
    };

    // ======================================
    // MAIN INTERFACE
    // ======================================

    return (
        <ThemedScreen>

            <ThemedHeader
                title={t("supplierDetails")}
                subtitle={
                    supplier?.supplier_name
                }
                navigation={navigation}
                onRefresh={refresh}
                refreshing={refreshing}
            />

            {loading ? (
                <LoadingState />
            ) : !supplier ? (
                <ErrorState
                    message={
                        t(
                            error ||
                            "supplierUnavailable"
                        )
                    }
                    onRetry={refresh}
                />
            ) : (
                <FlatList
                    data={medicines}

                    keyExtractor={item =>
                        String(item.medicine_id)
                    }

                    renderItem={renderMedicine}

                    ListHeaderComponent={
                        renderDetailsHeader()
                    }

                    ListEmptyComponent={
                        medicineError ? (
                            <ErrorState
                                message={
                                    t(medicineError)
                                }
                                onRetry={refresh}
                            />
                        ) : (
                            <EmptyState
                                title={
                                    t(
                                        "noAssociatedMedicines"
                                    )
                                }
                                message={
                                    t(
                                        "associatedMedicinesDescription"
                                    )
                                }
                                icon="medkit-outline"
                            />
                        )
                    }

                    ListFooterComponent={
                        <ThemedBanner
                            type="info"
                            message={
                                t("supplierReadOnly")
                            }
                        />
                    }

                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={refresh}
                            colors={[colors.blue]}
                            tintColor={colors.blue}
                            progressBackgroundColor={
                                colors.surface
                            }
                        />
                    }

                    contentContainerStyle={
                        styles.listContent
                    }

                    showsVerticalScrollIndicator={false}

                    initialNumToRender={6}

                    maxToRenderPerBatch={10}

                    windowSize={7}
                />
            )}

        </ThemedScreen>
    );
}

// ==========================================
// DYNAMIC STYLES
// ==========================================

function createStyles(colors, isDark) {
    return StyleSheet.create({
        listContent: {
            padding: 16,
            paddingBottom: 35
        },

        profile: {
            alignItems: "center",
            paddingVertical: 18
        },

        name: {
            color: colors.text,
            fontSize: 23,
            fontWeight: "800",
            textAlign: "center",
            marginTop: 17
        },

        supplierId: {
            color: colors.muted,
            fontSize: 12,
            marginTop: 7
        },

        location: {
            color: colors.blue,
            fontSize: 13,
            fontWeight: "600",
            marginTop: 7,
            textAlign: "center"
        },

        actionRow: {
            flexDirection: "row",
            gap: 10,
            marginTop: 8
        },

        contactButton: {
            flex: 1,
            marginBottom: 0,
            paddingHorizontal: 8
        },

        updated: {
            color: colors.muted,
            fontSize: 11,
            marginBottom: 16
        },

        statsGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            rowGap: 12,
            marginBottom: 14
        },

        statCard: {
            width: "48.5%",
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 13,
            padding: 14,
            elevation: isDark ? 0 : 1
        },

        statValue: {
            fontSize: 24,
            fontWeight: "800",
            marginTop: 10
        },

        statLabel: {
            color: colors.muted,
            fontSize: 12,
            marginTop: 5
        },

        attentionRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12
        },

        attentionTitle: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "700"
        },

        attentionSubtitle: {
            color: colors.muted,
            fontSize: 11,
            marginTop: 5
        },

        attentionValue: {
            color: colors.text,
            fontSize: 25,
            fontWeight: "800"
        },

        addressBox: {
            backgroundColor:
                colors.surfaceSecondary,
            borderRadius: 10,
            padding: 13,
            marginTop: 12
        },

        addressText: {
            color: colors.muted,
            fontSize: 12,
            lineHeight: 20
        }
    });
}