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
    formatSupplierLocation
} from "../utils/supplierUtils";

function ContactRow({
    icon,
    value,
    colors
}) {
    return (
        <View style={styles.contactRow}>
            <Ionicons
                name={icon}
                size={18}
                color={colors.blue}
                accessible={false}
            />

            <Text
                style={[
                    styles.contactText,
                    { color: colors.muted }
                ]}
            >
                {value}
            </Text>
        </View>
    );
}

export default function SupplierCard({
    supplier,
    onPress
}) {
    const {
        colors,
        t,
        isDark
    } = usePreferences();

    if (!supplier) {
        return null;
    }

    const name =
        supplier.supplier_name ||
        t("notAvailable");

    const contact =
        supplier.contact_person ||
        t("noContactPerson");

    const phone =
        supplier.phone ||
        supplier.phone_number ||
        t("notAvailable");

    const email =
        supplier.email ||
        t("notAvailable");

    const location =
        formatSupplierLocation(supplier) ||
        t("notAvailable");

    const status = String(
        supplier.status || ""
    ).toLowerCase();

    const active = status === "active";

    const statusColor = active
        ? isDark
            ? colors.green
            : "#047857"
        : colors.muted;

    const statusBackground = active
        ? colors.greenLight
        : colors.grayLight;

    return (
        <Pressable
            onPress={onPress}

            disabled={
                typeof onPress !== "function"
            }

            accessibilityRole="button"

            accessibilityLabel={[
                name,
                contact,
                phone,
                email,
                location,
                status
            ].filter(Boolean).join(", ")}

            style={({ pressed }) => [
                styles.card,
                {
                    backgroundColor:
                        colors.surface,

                    borderColor:
                        colors.border,

                    opacity:
                        pressed ? 0.8 : 1
                }
            ]}
        >
            <View style={styles.header}>
                <View
                    style={[
                        styles.iconBox,
                        {
                            backgroundColor:
                                colors.blueLight
                        }
                    ]}
                >
                    <Ionicons
                        name="business-outline"
                        size={27}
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
                            styles.identifier,
                            { color: colors.muted }
                        ]}
                    >
                        {t("supplierId")}: {
                            supplier.supplier_id
                        }
                    </Text>
                </View>

                <Ionicons
                    name="chevron-forward-outline"
                    size={22}
                    color={colors.muted}
                    accessible={false}
                />
            </View>

            <View
                style={[
                    styles.divider,
                    {
                        backgroundColor:
                            colors.divider
                    }
                ]}
            />

            <ContactRow
                icon="person-outline"
                value={contact}
                colors={colors}
            />

            <ContactRow
                icon="call-outline"
                value={phone}
                colors={colors}
            />

            <ContactRow
                icon="mail-outline"
                value={email}
                colors={colors}
            />

            <ContactRow
                icon="location-outline"
                value={location}
                colors={colors}
            />

            {!!status && (
                <View
                    style={[
                        styles.badge,
                        {
                            backgroundColor:
                                statusBackground
                        }
                    ]}
                >
                    <Ionicons
                        name={
                            active
                                ? "checkmark-circle-outline"
                                : "information-circle-outline"
                        }
                        size={16}
                        color={statusColor}
                    />

                    <Text
                        style={[
                            styles.badgeText,
                            { color: statusColor }
                        ]}
                    >
                        {status === "active" ||
                         status === "inactive"
                            ? t(status)
                            : supplier.status}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
        gap: 12
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    iconBox: {
        width: 52,
        height: 52,
        borderRadius: 14,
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

    identifier: {
        fontSize: 12,
        lineHeight: 18
    },

    divider: {
        height: StyleSheet.hairlineWidth
    },

    contactRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 9
    },

    contactText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 20
    },

    badge: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 6
    },

    badgeText: {
        fontSize: 12,
        fontWeight: "700"
    }
});