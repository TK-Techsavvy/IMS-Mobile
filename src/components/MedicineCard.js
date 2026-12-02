import React from "react";

import {
    View,
    Text,
    Pressable,
    StyleSheet
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    getMedicineQuantity
} from "../utils/medicineUtils";

import {
    getStockStatus
} from "../theme/colors";

export default function MedicineCard({
    medicine,
    onPress
}) {
    const {
        colors,
        t,
        formatNumber,
        formatCalendarDate
    } = usePreferences();

    if (!medicine) {
        return null;
    }

    const quantity = getMedicineQuantity(medicine);

    const status = getStockStatus(
        quantity,
        colors,
        t
    );

    const name =
        medicine.medicine_name ||
        medicine.generic_name ||
        t("unknown");

    const category =
        medicine.category_name ||
        t("notAvailable");

    const supplier =
        medicine.supplier_name ||
        t("notAvailable");

    const foreground =
        status.key === "normal"
            ? (
                colors === undefined
                    ? "#047857"
                    : colors.green
            )
            : status.color;

    return (
        <Pressable
            disabled={typeof onPress !== "function"}

            onPress={onPress}

            accessibilityRole="button"

            accessibilityLabel={
                `${name}, ${category}, ` +
                `${formatNumber(quantity)} ${t("units")}, ` +
                status.label
            }

            style={({ pressed }) => [
                styles.card,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.8 : 1
                }
            ]}
        >
            {/* MEDICINE HEADER */}

            <View style={styles.header}>
                <View
                    style={[
                        styles.icon,
                        {
                            backgroundColor:
                                colors.blueLight
                        }
                    ]}
                >
                    <Ionicons
                        name="medical-outline"
                        size={25}
                        color={colors.blue}
                        accessible={false}
                    />
                </View>

                <View style={styles.headerContent}>
                    <Text
                        style={[
                            styles.name,
                            { color: colors.text }
                        ]}
                    >
                        {name}
                    </Text>

                    <Text
                        style={[
                            styles.category,
                            { color: colors.muted }
                        ]}
                    >
                        {category}
                    </Text>

                    {!!medicine.strength && (
                        <Text
                            style={[
                                styles.secondary,
                                { color: colors.muted }
                            ]}
                        >
                            {medicine.strength}
                        </Text>
                    )}
                </View>

                <Ionicons
                    name="chevron-forward-outline"
                    size={20}
                    color={colors.muted}
                    accessible={false}
                />
            </View>

            {/* MEDICINE INFORMATION */}

            <View style={styles.information}>
                <View style={styles.infoRow}>
                    <Ionicons
                        name="business-outline"
                        size={16}
                        color={colors.muted}
                        accessible={false}
                    />

                    <Text
                        style={[
                            styles.infoText,
                            { color: colors.muted }
                        ]}
                    >
                        {supplier}
                    </Text>
                </View>

                {!!medicine.location_name && (
                    <View style={styles.infoRow}>
                        <Ionicons
                            name="location-outline"
                            size={16}
                            color={colors.muted}
                            accessible={false}
                        />

                        <Text
                            style={[
                                styles.infoText,
                                { color: colors.muted }
                            ]}
                        >
                            {medicine.location_name}
                        </Text>
                    </View>
                )}

                {!!medicine.expiry_date && (
                    <View style={styles.infoRow}>
                        <Ionicons
                            name="calendar-outline"
                            size={16}
                            color={colors.muted}
                            accessible={false}
                        />

                        <Text
                            style={[
                                styles.infoText,
                                { color: colors.muted }
                            ]}
                        >
                            {t("expiryDate")}: {
                                formatCalendarDate(
                                    medicine.expiry_date
                                )
                            }
                        </Text>
                    </View>
                )}
            </View>

            <View
                style={[
                    styles.divider,
                    {
                        backgroundColor: colors.border
                    }
                ]}
            />

            {/* STOCK INFORMATION */}

            <View style={styles.stockRow}>
                <View style={styles.stockContent}>
                    <Text
                        style={[
                            styles.stockLabel,
                            { color: colors.muted }
                        ]}
                    >
                        {t("availableStock")}
                    </Text>

                    <Text
                        style={[
                            styles.quantity,
                            { color: colors.text }
                        ]}
                    >
                        {formatNumber(quantity)}
                        {" "}
                        <Text style={styles.units}>
                            {t("units")}
                        </Text>
                    </Text>
                </View>

                <View
                    style={[
                        styles.badge,
                        {
                            backgroundColor:
                                status.background
                        }
                    ]}
                >
                    <View
                        style={[
                            styles.dot,
                            {
                                backgroundColor:
                                    foreground
                            }
                        ]}
                    />

                    <Text
                        style={[
                            styles.badgeText,
                            { color: foreground }
                        ]}
                    >
                        {status.label}
                    </Text>
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
        gap: 14,
        marginBottom: 12
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    icon: {
        width: 48,
        height: 48,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center"
    },

    headerContent: {
        flex: 1,
        minWidth: 0,
        gap: 4
    },

    name: {
        fontSize: 16,
        fontWeight: "700",
        lineHeight: 23
    },

    category: {
        fontSize: 13,
        lineHeight: 19
    },

    secondary: {
        fontSize: 12
    },

    information: {
        gap: 8
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7
    },

    infoText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 19
    },

    divider: {
        height: StyleSheet.hairlineWidth
    },

    stockRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },

    stockContent: {
        flexGrow: 1,
        gap: 5
    },

    stockLabel: {
        fontSize: 12
    },

    quantity: {
        fontSize: 25,
        fontWeight: "800"
    },

    units: {
        fontSize: 12,
        fontWeight: "500"
    },

    badge: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 6
    },

    dot: {
        width: 8,
        height: 8,
        borderRadius: 4
    },

    badgeText: {
        fontSize: 12,
        fontWeight: "700"
    }
});