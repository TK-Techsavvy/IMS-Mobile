import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import { getOrderById } from "../api/api";

import useAppTheme from "../hooks/useAppTheme";

import RecordDetailsScreen from "../components/RecordDetailsScreen";

import OrderStatusBadge from "../components/OrderStatusBadge";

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
    getReceivingProgress,
    isOrderOverdue,
    toNumber
} from "../utils/orderUtils";

const validateOrder = result =>
    Boolean(
        result?.success &&
        result.order &&
        Array.isArray(result.items)
    );

function ReceivingProgress({
    ordered,
    received
}) {
    const {
        styles,
        t,
        formatNumber
    } = useAppTheme(createStyles);

    const progress = getReceivingProgress(
        ordered,
        received
    );

    return (
        <View>
            <View style={styles.row}>
                <Text style={styles.label}>
                    {t("receivingProgress")}
                </Text>

                <Text style={styles.percentage}>
                    {progress.percentage}%
                </Text>
            </View>

            <View style={styles.track}>
                <View
                    style={[
                        styles.fill,
                        {
                            width: `${progress.percentage}%`
                        }
                    ]}
                />
            </View>

            <InfoRow
                label={t("orderedQuantity")}
                value={formatNumber(progress.ordered)}
            />

            <InfoRow
                label={t("receivedQuantity")}
                value={formatNumber(progress.received)}
            />

            <InfoRow
                label={t("outstandingQuantity")}
                value={formatNumber(progress.outstanding)}
                last
            />
        </View>
    );
}

function OrderContent({
    data,
    navigation
}) {
    const {
        styles,
        t,
        locale,
        formatNumber,
        formatCalendarDate
    } = useAppTheme(createStyles);

    const {
        order,
        items,
        financial
    } = data;

    const currency = value =>
        value == null
            ? t("notAvailable")
            : new Intl.NumberFormat(
                locale || "en-ZA",
                {
                    style: "currency",
                    currency: "ZAR"
                }
            ).format(toNumber(value));

    const ordered = items.reduce(
        (sum, item) =>
            sum + toNumber(item.quantity),
        0
    );

    const received = items.reduce(
        (sum, item) =>
            sum + toNumber(item.quantity_received),
        0
    );

    const outstandingValue =
        financial?.ordered_value != null &&
        financial?.received_value != null
            ? Math.max(
                0,
                toNumber(financial.ordered_value) -
                toNumber(financial.received_value)
            )
            : null;

    return (
        <>
            <ThemedCard>
                <View style={styles.profile}>
                    <ThemedIcon
                        name="clipboard-outline"
                        size={40}
                        boxSize={75}
                    />

                    <Text style={styles.title}>
                        {order.order_number}
                    </Text>

                    <Text style={styles.label}>
                        {order.supplier_name}
                    </Text>

                    <OrderStatusBadge
                        status={order.order_status}
                    />
                </View>
            </ThemedCard>

            {isOrderOverdue(order) && (
                <ThemedBanner
                    type="danger"
                    message={t("overdueNotice")}
                />
            )}

            <SectionTitle
                title={t("generalInformation")}
            />

            <ThemedCard>
                <InfoRow
                    label={t("orderNumber")}
                    value={order.order_number}
                    icon="clipboard-outline"
                />

                <InfoRow
                    label={t("supplierName")}
                    value={order.supplier_name}
                    icon="business-outline"
                />

                <InfoRow
                    label={t("orderedBy")}
                    value={order.ordered_by_name}
                    icon="person-outline"
                />

                <InfoRow
                    label={t("orderDate")}
                    value={formatCalendarDate(order.order_date)}
                    icon="calendar-outline"
                />

                <InfoRow
                    label={t("expectedDelivery")}
                    value={formatCalendarDate(order.expected_delivery)}
                    icon="time-outline"
                    last
                />

                {!!order.supplier_id && (
                    <ThemedButton
                        title={t("viewSupplierDetails")}
                        icon="business-outline"
                        variant="outline"
                        onPress={() =>
                            navigation.navigate(
                                "SupplierDetails",
                                {
                                    supplierId:
                                        order.supplier_id
                                }
                            )
                        }
                    />
                )}
            </ThemedCard>

            <SectionTitle
                title={t("receivingProgress")}
            />

            <ThemedCard>
                <ReceivingProgress
                    ordered={ordered}
                    received={received}
                />
            </ThemedCard>

            <SectionTitle
                title={t("financialSummary")}
            />

            <ThemedCard>
                <Text style={styles.label}>
                    {t("totalOrderValue")}
                </Text>

                <Text style={styles.amount}>
                    {currency(order.total_amount)}
                </Text>

                <ThemedDivider />

                <InfoRow
                    label={t("orderedValue")}
                    value={currency(financial?.ordered_value)}
                />

                <InfoRow
                    label={t("receivedValue")}
                    value={currency(financial?.received_value)}
                />

                <InfoRow
                    label={t("outstandingValue")}
                    value={currency(outstandingValue)}
                    last
                />
            </ThemedCard>

            <ThemedBanner
                type="info"
                message={t("financialNotice")}
            />

            <SectionTitle
                title={`${t("orderItems")} (${formatNumber(items.length)})`}
            />

            {items.length === 0 && (
                <EmptyState
                    title={t("noItems")}
                    icon="cube-outline"
                />
            )}

            {items.map((item, index) => (
                <ThemedCard
                    key={String(
                        item.purchase_order_item_id ?? index
                    )}
                >
                    <View style={styles.itemHeader}>
                        <ThemedIcon
                            name="medkit-outline"
                            size={24}
                            boxSize={45}
                        />

                        <View style={{ flex: 1 }}>
                            <Text style={styles.itemName}>
                                {item.medicine_name}
                            </Text>

                            <Text style={styles.label}>
                                {[
                                    item.generic_name,
                                    item.strength,
                                    item.dosage_form
                                ].filter(Boolean).join(" · ")}
                            </Text>
                        </View>
                    </View>

                    <ThemedDivider />

                    <ReceivingProgress
                        ordered={item.quantity}
                        received={item.quantity_received}
                    />

                    <ThemedDivider />

                    <InfoRow
                        label={t("unitPrice")}
                        value={currency(item.unit_price)}
                    />

                    <InfoRow
                        label={t("totalPrice")}
                        value={currency(item.total_price)}
                        last
                    />
                </ThemedCard>
            ))}

            <ThemedBanner
                type="info"
                message={t("orderReadOnly")}
            />
        </>
    );
}

export default function OrderDetailsScreen({
    route,
    navigation
}) {
    return (
        <RecordDetailsScreen
            navigation={navigation}
            title="orderDetails"
            recordId={route.params?.orderId}
            loadRecord={getOrderById}
            validateRecord={validateOrder}
            errorKey="orderLoadFailed"
        >
            {data => (
                <OrderContent
                    data={data}
                    navigation={navigation}
                />
            )}
        </RecordDetailsScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        profile: {
            alignItems: "center",
            paddingVertical: 15,
            gap: 12
        },
        title: {
            color: colors.text,
            fontSize: 24,
            fontWeight: "800",
            textAlign: "center"
        },
        label: {
            color: colors.muted,
            fontSize: 12
        },
        amount: {
            color: colors.blue,
            fontSize: 28,
            fontWeight: "800",
            marginVertical: 10
        },
        row: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between"
        },
        percentage: {
            color: colors.blue,
            fontSize: 17,
            fontWeight: "800"
        },
        track: {
            height: 10,
            borderRadius: 8,
            backgroundColor: colors.border,
            overflow: "hidden",
            marginVertical: 13
        },
        fill: {
            height: "100%",
            backgroundColor: colors.blue,
            borderRadius: 8
        },
        itemHeader: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12
        },
        itemName: {
            color: colors.text,
            fontSize: 16,
            fontWeight: "700",
            marginBottom: 5
        }
    });
}