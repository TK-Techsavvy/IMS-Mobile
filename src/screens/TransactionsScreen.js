import React, {
    useState,
    useCallback
} from "react";

import {
    View,
    Text,
    TextInput,
    ScrollView,
    StyleSheet,
    Alert
} from "react-native";

import {
    getTransactions
} from "../api/api";

import useAppTheme from "../hooks/useAppTheme";

import RecordListScreen from "../components/RecordListScreen";

import TransactionTypeBadge, {
    getTransactionPresentation
} from "../components/TransactionTypeBadge";

import {
    ThemedCard,
    ThemedIcon,
    ThemedDivider,
    ThemedButton,
    FilterChip
} from "../components/ThemedUI";

import {
    normaliseTransactionType,
    getTransactionType,
    getTransactionStatistics,
    transactionNumber,
    getDateKey,
    validateDateRange
} from "../utils/transactionUtils";

import {
    getTodayDateKey
} from "../utils/formatters";

function getFilters(records) {
    const types = new Map();

    records.forEach(item => {
        const value = normaliseTransactionType(
            item.transaction_type
        );

        if (value && !types.has(value)) {
            const config =
                getTransactionPresentation(
                    item.transaction_type
                );

            types.set(value, {
                value: `type:${value}`,
                label: config.key,
                rawLabel: config.rawLabel
            });
        }
    });

    return [
        { value: "all", label: "all" },
        { value: "in", label: "stockIn" },
        { value: "out", label: "stockOut" },
        { value: "other", label: "otherMovements" },
        ...types.values()
    ];
}

function matchesFilter(record, filter) {
    if (filter === "all") return true;

    if (filter.startsWith("type:")) {
        return normaliseTransactionType(
            record.transaction_type
        ) === filter.slice(5);
    }

    return getTransactionType(
        record.transaction_type
    ).direction === filter;
}

function getSearchText(record) {
    return [
        record.transaction_number,
        record.transaction_type,
        record.item,
        record.department,
        record.remarks,
        record.status,
        record.location_name,
        record.performed_by_name
    ].filter(Boolean).join(" ");
}

function getStatistics(records) {
    const stats =
        getTransactionStatistics(records);

    return [
        {
            label: "totalTransactions",
            value: stats.total,
            icon: "receipt-outline",
            type: "info"
        },
        {
            label: "stockIn",
            value: stats.stockIn,
            icon: "arrow-down-outline",
            type: "success"
        },
        {
            label: "stockOut",
            value: stats.stockOut,
            icon: "arrow-up-outline",
            type: "warning"
        },
        {
            label: "otherMovements",
            value: records.filter(
                item =>
                    getTransactionType(
                        item.transaction_type
                    ).direction === "other"
            ).length,
            icon: "swap-horizontal-outline",
            type: "neutral"
        }
    ];
}

function TransactionCard({
    transaction,
    navigation
}) {
    const {
        styles,
        t,
        formatNumber,
        formatCalendarDate,
        statusColors
    } = useAppTheme(createStyles);

    const config =
        getTransactionPresentation(
            transaction.transaction_type
        );

    const direction =
        getTransactionType(
            transaction.transaction_type
        ).direction;

    const quantity =
        transactionNumber(transaction.quantity);

    const movement =
        direction === "in"
            ? `+${formatNumber(Math.abs(quantity))}`
            : direction === "out"
                ? `−${formatNumber(Math.abs(quantity))}`
                : formatNumber(quantity);

    return (
        <ThemedCard
            onPress={() =>
                navigation.navigate(
                    "TransactionDetails",
                    {
                        transactionId:
                            transaction.transaction_id
                    }
                )
            }
        >
            <View style={styles.row}>
                <ThemedIcon
                    name={config.icon}
                    type={config.type}
                    size={25}
                    boxSize={45}
                />

                <View style={{ flex: 1 }}>
                    <Text style={styles.heading}>
                        {transaction.transaction_number}
                    </Text>

                    <Text style={styles.caption}>
                        {formatCalendarDate(
                            transaction.transaction_date
                        )}
                    </Text>
                </View>

                <Text style={[
                    styles.quantity,
                    {
                        color: statusColors(
                            config.type
                        ).color
                    }
                ]}>
                    {movement}
                </Text>
            </View>

            <View style={{ marginTop: 12 }}>
                <TransactionTypeBadge
                    type={transaction.transaction_type}
                />
            </View>

            <ThemedDivider />

            <Text style={styles.heading}>
                {transaction.item ||
                    t("notAvailable")}
            </Text>

            <Text style={styles.caption}>
                {t("location")}:{" "}
                {transaction.location_name ||
                    t("notAvailable")}
            </Text>

            <Text style={styles.caption}>
                {t("performedBy")}:{" "}
                {transaction.performed_by_name ||
                    t("notAvailable")}
            </Text>

            <Text style={styles.caption}>
                {t("status")}:{" "}
                {transaction.status
                    ? t(
                        normaliseTransactionType(
                            transaction.status
                        )
                    )
                    : t("unknown")}
            </Text>
        </ThemedCard>
    );
}

export default function TransactionsScreen({
    navigation
}) {
    const {
        colors,
        styles,
        t,
        preferences
    } = useAppTheme(createStyles);

    const [preset, setPreset] = useState("all");

    const [fromInput, setFromInput] = useState("");
    const [toInput, setToInput] = useState("");

    const [range, setRange] = useState({
        from: "",
        to: ""
    });

    const selectPreset = value => {
        setPreset(value);

        if (value === "all") {
            setRange({ from: "", to: "" });
            setFromInput("");
            setToInput("");
            return;
        }

        if (value === "custom") return;

        const today = getTodayDateKey(
            preferences.timeZone
        );

        const start = new Date(
            `${today}T00:00:00Z`
        );

        const days =
            value === "today"
                ? 0
                : value === "7"
                    ? 6
                    : 29;

        start.setUTCDate(
            start.getUTCDate() - days
        );

        const from =
            start.toISOString().slice(0, 10);

        setFromInput(from);
        setToInput(today);

        setRange({
            from,
            to: today
        });
    };

    const applyCustomRange = () => {
        const from = fromInput.trim();
        const to = toInput.trim();

        if (validateDateRange(from, to)) {
            Alert.alert(
                t("error"),
                t("invalidDateRange")
            );
            return;
        }

        setRange({ from, to });
    };

    const extraFilter = useCallback(
        transaction => {
            if (!range.from && !range.to) {
                return true;
            }

            const date = getDateKey(
                transaction.transaction_date
            );

            if (!date) return false;

            return (
                (!range.from || date >= range.from) &&
                (!range.to || date <= range.to)
            );
        },
        [range]
    );

    const presets = [
        { value: "all", label: "all" },
        { value: "today", label: "today" },
        { value: "7", label: "last7Days" },
        { value: "30", label: "last30Days" },
        { value: "custom", label: "customRange" }
    ];

    const filterPanel = (
        <ThemedCard>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
            >
                {presets.map(item => (
                    <FilterChip
                        key={item.value}
                        label={t(item.label)}
                        selected={preset === item.value}
                        onPress={() =>
                            selectPreset(item.value)
                        }
                    />
                ))}
            </ScrollView>

            {preset === "custom" && (
                <View style={styles.datePanel}>
                    <Text style={styles.caption}>
                        {t("startDate")}
                    </Text>

                    <TextInput
                        value={fromInput}
                        onChangeText={setFromInput}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={colors.muted}
                        style={styles.input}
                        maxLength={10}
                    />

                    <Text style={styles.caption}>
                        {t("endDate")}
                    </Text>

                    <TextInput
                        value={toInput}
                        onChangeText={setToInput}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={colors.muted}
                        style={styles.input}
                        maxLength={10}
                    />

                    <ThemedButton
                        title={t("applyFilters")}
                        onPress={applyCustomRange}
                    />
                </View>
            )}
        </ThemedCard>
    );

    return (
        <RecordListScreen
            navigation={navigation}
            title="transactions"
            subtitle="stockMovements"
            loadRecords={getTransactions}
            errorKey="transactionsLoadFailed"
            emptyKey="noTransactions"
            searchKey="searchTransactions"
            recordKey="transaction_id"
            getSearchText={getSearchText}
            getFilters={getFilters}
            matchesFilter={matchesFilter}
            getStatistics={getStatistics}
            extraFilter={extraFilter}
            filterPanel={filterPanel}
            notice="movementNotice"
            renderRecord={transaction => (
                <TransactionCard
                    transaction={transaction}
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
        quantity: {
            fontSize: 21,
            fontWeight: "800"
        },
        datePanel: {
            marginTop: 12,
            gap: 9
        },
        input: {
            backgroundColor: colors.input,
            color: colors.text,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 10,
            padding: 13,
            fontSize: 14
        }
    });
}