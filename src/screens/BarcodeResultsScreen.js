import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    useAppTheme
} from "../hooks/useAppTheme";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedScroll,
    ThemedCard,
    ThemedButton,
    ThemedBanner,
    SectionTitle
} from "../components/ThemedUI";

import MedicineCard
    from "../components/MedicineCard";

export default function BarcodeResultsScreen({
    navigation,
    route
}) {
    const {
        colors,
        styles,
        t,
        formatNumber,
        formatDateTime
    } = useAppTheme(createStyles);

    const code = route.params?.code || "";

    const matches = Array.isArray(
        route.params?.matches
    )
        ? route.params.matches
        : [];

    const checkedAt =
        route.params?.checkedAt;

    const count = matches.length;

    const found = count > 0;
    const multiple = count > 1;

    const statusColor = !found
        ? colors.red
        : multiple
            ? colors.orange
            : colors.green;

    const statusBackground = !found
        ? colors.redLight
        : multiple
            ? colors.orangeLight
            : colors.greenLight;

    const statusIcon = !found
        ? "search-outline"
        : multiple
            ? "layers-outline"
            : "checkmark-circle-outline";

    const statusTitle = !found
        ? t("barcodeNotFound")
        : multiple
            ? t("duplicateBarcode")
            : t("barcodeFound");

    const scanAgain = () => {
        navigation.goBack();
    };

    const openMedicine = medicine => {
        navigation.navigate(
            "MedicineDetails",
            { medicine }
        );
    };

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("barcodeResults")}
                subtitle="IMS Mobile"
                navigation={navigation}
            />

            <ThemedScroll>
                {/* RESULT STATUS */}

                <ThemedCard>
                    <View style={styles.resultHeader}>
                        <View style={[
                            styles.statusIcon,
                            {
                                backgroundColor:
                                    statusBackground
                            }
                        ]}>
                            <Ionicons
                                name={statusIcon}
                                size={44}
                                color={statusColor}
                            />
                        </View>

                        <Text style={[
                            styles.resultTitle,
                            { color: statusColor }
                        ]}>
                            {statusTitle}
                        </Text>

                        <Text style={styles.description}>
                            {t("matchCount", {
                                count: formatNumber(count)
                            })}
                        </Text>
                    </View>

                    <View style={styles.codeContainer}>
                        <Ionicons
                            name="barcode-outline"
                            size={28}
                            color={colors.blue}
                        />

                        <View style={{ flex: 1 }}>
                            <Text style={styles.label}>
                                {t("scannedCode")}
                            </Text>

                            <Text
                                selectable
                                style={styles.code}
                            >
                                {code || "—"}
                            </Text>
                        </View>
                    </View>

                    {!!checkedAt && (
                        <Text style={styles.timestamp}>
                            {t("lastUpdated")}:{" "}
                            {formatDateTime(checkedAt)}
                        </Text>
                    )}
                </ThemedCard>

                {/* NO MATCH */}

                {!found && (
                    <ThemedBanner
                        type="warning"
                        message={
                            t("barcodeNotFoundDescription")
                        }
                    />
                )}

                {/* DUPLICATE MATCHES */}

                {multiple && (
                    <ThemedBanner
                        type="warning"
                        message={
                            t("duplicateBarcodeDescription")
                        }
                    />
                )}

                {/* MATCHING MEDICINES */}

                {found && (
                    <>
                        <SectionTitle
                            title={t("medicines")}
                        />

                        {matches.map((medicine, index) => (
                            <View
                                key={
                                    medicine.medicine_id ??
                                    index
                                }
                                style={styles.medicineContainer}
                            >
                                <MedicineCard
                                    medicine={medicine}
                                    onPress={() =>
                                        openMedicine(medicine)
                                    }
                                />
                            </View>
                        ))}
                    </>
                )}

                {/* SINGLE MATCH ACTION */}

                {count === 1 && (
                    <ThemedButton
                        title={t("viewMedicine")}
                        icon="medical-outline"
                        onPress={() =>
                            openMedicine(matches[0])
                        }
                    />
                )}

                {/* SCAN AGAIN */}

                <ThemedButton
                    title={t("scanAgain")}
                    icon="scan-outline"
                    variant={found ? "outline" : "primary"}
                    onPress={scanAgain}
                />

                <ThemedBanner
                    type="info"
                    message={t("barcodeReadOnly")}
                />
            </ThemedScroll>
        </ThemedScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        resultHeader: {
            alignItems: "center",
            paddingVertical: 18
        },

        statusIcon: {
            width: 85,
            height: 85,
            borderRadius: 25,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 15
        },

        resultTitle: {
            fontSize: 22,
            fontWeight: "800",
            textAlign: "center"
        },

        description: {
            fontSize: 13,
            color: colors.muted,
            textAlign: "center",
            marginTop: 8
        },

        codeContainer: {
            flexDirection: "row",
            alignItems: "center",
            gap: 13,
            backgroundColor: colors.surfaceSecondary,
            borderRadius: 12,
            padding: 15,
            marginTop: 10
        },

        label: {
            fontSize: 12,
            color: colors.muted,
            marginBottom: 5
        },

        code: {
            fontSize: 18,
            fontWeight: "800",
            color: colors.text
        },

        timestamp: {
            color: colors.muted,
            fontSize: 11,
            marginTop: 12
        },

        medicineContainer: {
            marginBottom: 12
        }
    });
}