import React, {
    useMemo
} from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    getMedicineQuantity,
    getMedicineExpiryStatus
} from "../utils/medicineUtils";

import useCachedInventory from "../hooks/useCachedInventory";

import OfflineInventoryBanner from "../components/OfflineInventoryBanner";

import DesignCard from "../components/DesignCard";

import DesignStatusBadge from "../components/DesignStatusBadge";

import InlineFeedback from "../components/InlineFeedback";

import FeedbackState from "../components/FeedbackState";

import {
    DetailsSkeleton
} from "../components/SkeletonLayouts";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedScroll,
    SectionTitle,
    InfoRow
} from "../components/ThemedUI";

export default function OfflineMedicineDetailsScreen({
    navigation,
    route
}) {
    const {
        colors,
        t,
        formatNumber,
        formatCalendarDate,
        getToday
    } = usePreferences();

    const {
        medicines,
        available,
        cachedAt,
        expired,
        loading,
        refreshing,
        error,
        refresh
    } = useCachedInventory();

    const medicineId = Number(
        route.params?.medicineId ??
        route.params?.medicine?.medicine_id
    );

    const medicine = useMemo(() => {
        if (!available || error) {
            return null;
        }

        return medicines.find(item =>
            Number(item.medicine_id) === medicineId
        ) || null;
    }, [
        available,
        error,
        medicines,
        medicineId
    ]);

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    const quantity = medicine
        ? getMedicineQuantity(medicine)
        : null;

    const expiry = medicine
        ? getMedicineExpiryStatus(
            medicine.expiry_date,
            getToday()
        )
        : null;

    const fields = medicine
        ? [
            ["genericName", medicine.generic_name],
            ["brandName", medicine.brand_name],
            ["category", medicine.category_name],
            ["strength", medicine.strength],
            ["dosageForm", medicine.dosage_form],
            ["supplier", medicine.supplier_name],
            ["location", medicine.location_name],
            ["batchNumber", medicine.batch_number],
            [
                "expiryDate",
                medicine.expiry_date
                    ? formatCalendarDate(
                        medicine.expiry_date
                    )
                    : "—"
            ],
            ["barcode", medicine.barcode],
            ["SKU", medicine.sku]
        ]
        : [];

    const restricted =
        error?.authenticationError ||
        error?.status === 401 ||
        error?.status === 403;

    const renderContent = () => {
        if (restricted) {
            return (
                <FeedbackState
                    type={
                        error?.status === 403
                            ? "permission"
                            : "session"
                    }

                    message={error?.message}
                />
            );
        }

        if (loading && !medicine) {
            return <DetailsSkeleton rows={6}/>;
        }

        if (!medicine) {
            return (
                <FeedbackState
                    type={error ? "error" : "empty"}

                    title={
                        expired
                            ? t("cacheExpired")
                            : t("offlineInventory")
                    }

                    message={
                        error?.message ||
                        t("offlineInventoryUnavailable")
                    }

                    actionLabel={t("back")}

                    onAction={() =>
                        navigation.goBack()
                    }
                />
            );
        }

        return (
            <>
                <OfflineInventoryBanner
                    cachedAt={cachedAt}
                />

                <InlineFeedback
                    type="info"

                    title={t("readOnly")}

                    message={
                        t("offlineInventoryNotice")
                    }
                />

                <DesignCard>
                    <View style={styles.hero}>
                        <View style={styles.iconBox}>
                            <Ionicons
                                name="medical-outline"
                                size={36}
                                color={colors.blue}
                            />
                        </View>

                        <Text style={styles.name}>
                            {medicine.medicine_name ||
                                "—"}
                        </Text>

                        <Text style={styles.subtitle}>
                            {[
                                medicine.strength,
                                medicine.dosage_form
                            ].filter(Boolean).join(" ")}
                        </Text>

                        <DesignStatusBadge
                            quantity={quantity}
                        />
                    </View>
                </DesignCard>

                <SectionTitle
                    title={t("stockQuantity")}
                />

                <DesignCard>
                    <View style={styles.stockContent}>
                        <Text style={styles.quantity}>
                            {quantity === null
                                ? "—"
                                : formatNumber(quantity)}
                        </Text>

                        <Text style={styles.subtitle}>
                            {t("units")}
                        </Text>

                        <Text style={styles.subtitle}>
                            {t("readOnly")}
                        </Text>
                    </View>
                </DesignCard>

                {expiry?.days !== null &&
                    expiry?.days !== undefined &&
                    expiry.days <= 30 && (
                        <InlineFeedback
                            type={
                                expiry.days < 0
                                    ? "danger"
                                    : "warning"
                            }

                            title={t(expiry.key)}

                            message={
                                `${t("expiryDate")}: ` +
                                formatCalendarDate(
                                    medicine.expiry_date
                                )
                            }
                        />
                    )}

                <SectionTitle
                    title={t("medicineDetails")}
                />

                <DesignCard>
                    {fields.map(
                        ([label, value], index) => (
                            <InfoRow
                                key={label}

                                label={t(label)}

                                value={
                                    value == null ||
                                    value === ""
                                        ? "—"
                                        : String(value)
                                }

                                last={
                                    index ===
                                    fields.length - 1
                                }
                            />
                        )
                    )}
                </DesignCard>

                <InlineFeedback
                    type="warning"

                    message={
                        t("offlineInventoryNotice")
                    }
                />
            </>
        );
    };

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("medicineDetails")}

                subtitle={t("readOnly")}

                navigation={navigation}

                onRefresh={refresh}

                refreshing={refreshing}
            />

            <ThemedScroll>
                <View style={styles.content}>
                    {renderContent()}
                </View>
            </ThemedScroll>
        </ThemedScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        content: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            gap: 14
        },

        hero: {
            alignItems: "center",
            paddingVertical: 16,
            gap: 12
        },

        iconBox: {
            width: 76,
            height: 76,
            borderRadius: 20,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        name: {
            fontSize: 23,
            fontWeight: "800",
            color: colors.text,
            textAlign: "center"
        },

        subtitle: {
            fontSize: 13,
            color: colors.muted,
            textAlign: "center",
            lineHeight: 20
        },

        stockContent: {
            alignItems: "center",
            paddingVertical: 12,
            gap: 8
        },

        quantity: {
            fontSize: 36,
            fontWeight: "800",
            color: colors.blue,
            textAlign: "center"
        }
    });
}