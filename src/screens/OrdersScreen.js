import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import { getOrders } from "../api/api";

import useAppTheme from "../hooks/useAppTheme";

import RecordListScreen from "../components/RecordListScreen";

import OrderStatusBadge, {
    ORDER_STATUS_CONFIG
} from "../components/OrderStatusBadge";

import {
    ThemedCard,
    ThemedIcon,
    ThemedDivider,
    ThemedBanner
} from "../components/ThemedUI";

import {
    normaliseStatus,
    isOrderOverdue,
    getReceivingProgress,
    toNumber
} from "../utils/orderUtils";

const isCompleted = order =>
    ["received", "delivered"].includes(
        normaliseStatus(order.order_status)
    );

function getFilters(records) {
    const statuses = [...new Set(
        records
            .map(item =>
                normaliseStatus(item.order_status)
            )
            .filter(Boolean)
    )];

    return [
        { value: "all", label: "all" },
        { value: "completed", label: "completed" },
        { value: "overdue", label: "overdue" },

        ...statuses
            .filter(status =>
                !["completed", "overdue", "all"].includes(status)
            )
            .map(status => ({
                value: status,
                label:
                    ORDER_STATUS_CONFIG[status]?.key ||
                    status,
                rawLabel:
                    ORDER_STATUS_CONFIG[status]
                        ? undefined
                        : status
            }))
    ];
}

function matchesFilter(order, filter) {
    if (filter === "all") return true;

    if (filter === "completed") {
        return isCompleted(order);
    }

    if (filter === "overdue") {
        return isOrderOverdue(order);
    }

    return normaliseStatus(
        order.order_status
    ) === filter;
}

function getSearchText(order) {
    return [
        order.order_number,
        order.supplier_name,
        order.ordered_by_name,
        order.order_status,
        order.purchase_order_id
    ].filter(Boolean).join(" ");
}

function OrderCard({
    order,
    navigation
}) {
    const {
        colors,
        styles,
        t,
        locale,
        formatNumber,
        formatCalendarDate
    } = useAppTheme(createStyles);

    const currency = value =>
        new Intl.NumberFormat(locale || "en-ZA", {
            style: "currency",
            currency: "ZAR"
        }).format(toNumber(value));

    const progress = getReceivingProgress(
        order.total_quantity,
        order.total_quantity_received
    );

    return (
        <ThemedCard
            onPress={() =>
                navigation.navigate(
                    "OrderDetails",
                    {
                        orderId: order.purchase_order_id
                    }
                )
            }
        >
            <View style={styles.row}>
                <ThemedIcon
                    name="clipboard-outline"
                    size={25}
                    boxSize={46}
                />

                <View style={{ flex: 1 }}>
                    <Text style={styles.heading}>
                        {order.order_number}
                    </Text>

                    <Text style={styles.caption}>
                        {order.supplier_name ||
                            t("notAvailable")}
                    </Text>
                </View>
            </View>

            <View style={styles.badge}>
                <OrderStatusBadge
                    status={order.order_status}
                />
            </View>

            <ThemedDivider />

            <Text style={styles.caption}>
                {t("orderDate")}:{" "}
                {formatCalendarDate(order.order_date)}
            </Text>

            <Text style={styles.caption}>
                {t("expectedDelivery")}:{" "}
                {formatCalendarDate(order.expected_delivery)}
            </Text>

            <Text style={styles.amount}>
                {currency(order.total_amount)}
            </Text>

            <View style={styles.progressHeader}>
                <Text style={styles.caption}>
                    {t("receivingProgress")}
                </Text>

                <Text style={styles.heading}>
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

            <Text style={styles.caption}>
                {formatNumber(progress.received)} /{" "}
                {formatNumber(progress.ordered)}{" "}
                {t("units")}
            </Text>

            {isOrderOverdue(order) && (
                <ThemedBanner
                    type="danger"
                    message={t("overdueNotice")}
                />
            )}
        </ThemedCard>
    );
}

export default function OrdersScreen({
    navigation
}) {
    const { locale } = useAppTheme();

    const getStatistics = records => {
        const total = records.reduce(
            (sum, order) =>
                sum + toNumber(order.total_amount),
            0
        );

        return [
            {
                label: "totalOrders",
                value: records.length,
                icon: "clipboard-outline",
                type: "info"
            },
            {
                label: "pending",
                value: records.filter(
                    item =>
                        normaliseStatus(item.order_status) === "pending"
                ).length,
                icon: "time-outline",
                type: "warning"
            },
            {
                label: "completed",
                value: records.filter(isCompleted).length,
                icon: "checkmark-done-outline",
                type: "success"
            },
            {
                label: "overdue",
                value: records.filter(isOrderOverdue).length,
                icon: "alert-circle-outline",
                type: "danger"
            },
            {
                label: "totalOrderValue",
                display: new Intl.NumberFormat(
                    locale || "en-ZA",
                    {
                        style: "currency",
                        currency: "ZAR"
                    }
                ).format(total),
                icon: "cash-outline",
                type: "info"
            }
        ];
    };

    return (
        <RecordListScreen
            navigation={navigation}
            title="purchaseOrders"
            subtitle="procurement"
            loadRecords={getOrders}
            errorKey="ordersLoadFailed"
            emptyKey="noOrders"
            searchKey="searchOrders"
            recordKey="purchase_order_id"
            getSearchText={getSearchText}
            getFilters={getFilters}
            matchesFilter={matchesFilter}
            getStatistics={getStatistics}
            renderRecord={order => (
                <OrderCard
                    order={order}
                    navigation={navigation}
                />
            )}
        />
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        row: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12
        },
        heading: {
            color: colors.text,
            fontSize: 15,
            fontWeight: "700"
        },
        caption: {
            color: colors.muted,
            fontSize: 12,
            marginTop: 5
        },
        badge: {
            marginTop: 12
        },
        amount: {
            color: colors.text,
            fontSize: 23,
            fontWeight: "800",
            marginVertical: 14
        },
        progressHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center"
        },
        track: {
            height: 8,
            borderRadius: 8,
            backgroundColor: colors.border,
            overflow: "hidden",
            marginVertical: 9
        },
        fill: {
            height: "100%",
            borderRadius: 8,
            backgroundColor: colors.blue
        }
    });
}