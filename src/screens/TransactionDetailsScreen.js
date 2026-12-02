import React from "react";

import {
    View,
    Text,
    StyleSheet,
    Share,
    Alert
} from "react-native";

import {
    getTransactionById
} from "../api/api";

import useAppTheme from "../hooks/useAppTheme";

import RecordDetailsScreen from "../components/RecordDetailsScreen";

import TransactionTypeBadge, {
    getTransactionPresentation
} from "../components/TransactionTypeBadge";

import {
    ThemedCard,
    ThemedIcon,
    ThemedButton,
    ThemedBanner,
    ThemedDivider,
    SectionTitle,
    InfoRow,
    EmptyState
} from "../components/ThemedUI";

import {
    transactionNumber
} from "../utils/transactionUtils";

const validateTransaction = result =>
    Boolean(
        result?.success &&
        result.transaction &&
        Array.isArray(result.items)
    );

function TransactionContent({ data }) {
    const {
        styles,
        t,
        locale,
        formatNumber,
        formatCalendarDate,
        formatDateTime
    } = useAppTheme(createStyles);

    const {
        transaction,
        items
    } = data;

    const config =
        getTransactionPresentation(
            transaction.transaction_type
        );

    const currency = value => {
        if (
            value == null ||
            value === "" ||
            !Number.isFinite(Number(value))
        ) {
            return t("notAvailable");
        }

        return new Intl.NumberFormat(
            locale || "en-ZA",
            {
                style: "currency",
                currency: "ZAR"
            }
        ).format(Number(value));
    };

    const totalQuantity = items.reduce(
        (sum, item) =>
            sum + transactionNumber(item.quantity),
        0
    );

    const medicineCount = new Set(
        items
            .map(item => item.medicine_id)
            .filter(id => id != null)
    ).size;

    const batchCount = new Set(
        items
            .map(item => item.batch_id)
            .filter(id => id != null)
    ).size;

    const shareReference = async () => {
        try {
            await Share.share({
                message: [
                    `${t("transactionNumber")}: ${transaction.transaction_number}`,
                    `${t("transactionDate")}: ${formatCalendarDate(transaction.transaction_date)}`
                ].join("\n")
            });

        } catch {
            Alert.alert(
                t("error"),
                t("shareFailed")
            );
        }
    };

    return (
        <>
            <ThemedCard>
                <View style={styles.profile}>
                    <ThemedIcon
                        name={config.icon}
                        type={config.type}
                        size={40}
                        boxSize={75}
                    />

                    <Text style={styles.title}>
                        {transaction.transaction_number}
                    </Text>

                    <TransactionTypeBadge
                        type={transaction.transaction_type}
                    />

                    <Text style={styles.label}>
                        {formatCalendarDate(
                            transaction.transaction_date
                        )}
                    </Text>
                </View>

                <ThemedButton
                    title={t("shareReference")}
                    icon="share-social-outline"
                    variant="outline"
                    onPress={shareReference}
                />
            </ThemedCard>

            <SectionTitle
                title={t("inventoryStatistics")}
            />

            <ThemedCard>
                <View style={styles.stats}>
                    <View style={styles.stat}>
                        <Text style={styles.value}>
                            {formatNumber(totalQuantity)}
                        </Text>

                        <Text style={styles.label}>
                            {t("quantity")}
                        </Text>
                    </View>

                    <View style={styles.stat}>
                        <Text style={styles.value}>
                            {formatNumber(medicineCount)}
                        </Text>

                        <Text style={styles.label}>
                            {t("medicines")}
                        </Text>
                    </View>

                    <View style={styles.stat}>
                        <Text style={styles.value}>
                            {formatNumber(batchCount)}
                        </Text>

                        <Text style={styles.label}>
                            {t("batches")}
                        </Text>
                    </View>
                </View>
            </ThemedCard>

            <SectionTitle
                title={t("generalInformation")}
            />

            <ThemedCard>
                <InfoRow
                    label={t("transactionNumber")}
                    value={transaction.transaction_number}
                    icon="receipt-outline"
                />

                <InfoRow
                    label={t("transactionDate")}
                    value={
                        formatCalendarDate(
                            transaction.transaction_date
                        )
                    }
                    icon="calendar-outline"
                />

                <InfoRow
                    label={t("status")}
                    value={
                        transaction.status
                            ? t(
                                String(transaction.status)
                                    .toLowerCase()
                            )
                            : t("unknown")
                    }
                    icon="checkmark-circle-outline"
                />

                <InfoRow
                    label={t("department")}
                    value={transaction.department}
                    icon="business-outline"
                />

                <InfoRow
                    label={t("location")}
                    value={transaction.location_name}
                    icon="location-outline"
                />

                <InfoRow
                    label={t("performedBy")}
                    value={transaction.performed_by_name}
                    icon="person-outline"
                />

                <InfoRow
                    label={t("createdAt")}
                    value={
                        formatDateTime(
                            transaction.created_at
                        )
                    }
                    icon="time-outline"
                />

                <InfoRow
                    label={t("remarks")}
                    value={transaction.remarks}
                    icon="document-text-outline"
                    last
                />
            </ThemedCard>

            <SectionTitle
                title={`${t("transactionItems")} (${formatNumber(items.length)})`}
            />

            {items.length === 0 && (
                <EmptyState
                    title={t("noItems")}
                    icon="cube-outline"
                />
            )}

            {items.map((item, index) => {
                const quantity =
                    Number(item.quantity);

                const unitCost =
                    Number(item.unit_cost);

                const validValue =
                    item.quantity != null &&
                    item.quantity !== "" &&
                    item.unit_cost != null &&
                    item.unit_cost !== "" &&
                    Number.isFinite(quantity) &&
                    Number.isFinite(unitCost);

                return (
                    <ThemedCard
                        key={String(
                            item.transaction_item_id ??
                            index
                        )}
                    >
                        <View style={styles.itemHeader}>
                            <ThemedIcon
                                name="medkit-outline"
                                size={24}
                                boxSize={45}
                            />

                            <Text style={styles.itemName}>
                                {item.item ||
                                    t("notAvailable")}
                            </Text>
                        </View>

                        <ThemedDivider />

                        <InfoRow
                            label={t("medicineId")}
                            value={item.medicine_id}
                        />

                        <InfoRow
                            label={t("batchNumber")}
                            value={item.batch_number}
                        />

                        <InfoRow
                            label={t("quantity")}
                            value={
                                formatNumber(item.quantity)
                            }
                        />

                        <InfoRow
                            label={t("unitCost")}
                            value={currency(item.unit_cost)}
                        />

                        <InfoRow
                            label={t("movementValue")}
                            value={
                                validValue
                                    ? currency(
                                        quantity * unitCost
                                    )
                                    : t("notAvailable")
                            }
                        />

                        <InfoRow
                            label={t("expiryDate")}
                            value={
                                formatCalendarDate(
                                    item.expiry_date
                                )
                            }
                        />

                        <InfoRow
                            label={t("notes")}
                            value={item.notes}
                            last
                        />
                    </ThemedCard>
                );
            })}

            <ThemedBanner
                type="info"
                message={t("transactionReadOnly")}
            />
        </>
    );
}

export default function TransactionDetailsScreen({
    route,
    navigation
}) {
    return (
        <RecordDetailsScreen
            navigation={navigation}
            title="transactionDetails"
            recordId={route.params?.transactionId}
            loadRecord={getTransactionById}
            validateRecord={validateTransaction}
            errorKey="transactionLoadFailed"
        >
            {data => (
                <TransactionContent data={data} />
            )}
        </RecordDetailsScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        profile: {
            alignItems: "center",
            gap: 12,
            paddingVertical: 16
        },
        title: {
            color: colors.text,
            fontSize: 23,
            fontWeight: "800",
            textAlign: "center"
        },
        label: {
            color: colors.muted,
            fontSize: 12,
            textAlign: "center"
        },
        stats: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8
        },
        stat: {
            flex: 1,
            alignItems: "center",
            gap: 7
        },
        value: {
            color: colors.blue,
            fontSize: 23,
            fontWeight: "800"
        },
        itemHeader: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12
        },
        itemName: {
            flex: 1,
            color: colors.text,
            fontSize: 16,
            fontWeight: "700"
        }
    });
}