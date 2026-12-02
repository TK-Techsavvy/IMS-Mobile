import React, {
    useState,
    useMemo,
    useCallback
} from "react";

import {
    View,
    Text,
    FlatList,
    ScrollView,
    StyleSheet,
    RefreshControl
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    useSync
} from "../context/SyncContext";

import useRefreshableData from "../hooks/useRefreshableData";

import AccessibleInput from "./AccessibleInput";
import AccessibleIconButton from "./AccessibleIconButton";
import RecordStatistics from "./RecordStatistics";
import FeedbackState from "./FeedbackState";
import InlineFeedback from "./InlineFeedback";
import DesignButton from "./DesignButton";

import {
    ListSkeleton
} from "./SkeletonLayouts";

import {
    ThemedScreen,
    ThemedHeader,
    FilterChip
} from "./ThemedUI";

export default function RecordListScreen({
    navigation,
    title,
    subtitle,
    loadRecords,
    errorKey,
    emptyKey,
    searchKey,
    recordKey,
    getSearchText,
    getFilters,
    matchesFilter,
    getStatistics,
    renderRecord,
    extraFilter,
    filterPanel,
    notice
}) {
    const {
        colors,
        t,
        formatNumber,
        formatDateTime
    } = usePreferences();

    const {
        isOffline,
        isServerUnavailable,
        refreshConnection
    } = useNetwork();

    const { syncVersion } = useSync();

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const loader = useCallback(async () => {
        const result = await loadRecords();

        if (!Array.isArray(result)) {
            throw new Error("invalidRecordResponse");
        }

        return result;
    }, [loadRecords]);

    const {
        data,
        loading,
        refreshing,
        error,
        stale,
        lastUpdated,
        refresh
    } = useRefreshableData({
        loader,
        refreshVersion: syncVersion,
        requiresOnline: true
    });

    const records = Array.isArray(data)
        ? data
        : [];

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    const filters = useMemo(
        () => typeof getFilters === "function"
            ? getFilters(records)
            : [{ value: "all", label: "all" }],
        [records, getFilters]
    );

    const statistics = useMemo(
        () => typeof getStatistics === "function"
            ? getStatistics(records)
            : [],
        [records, getStatistics]
    );

    const filteredRecords = useMemo(() => {
        const query = search.trim().toLowerCase();

        return records.filter(record => {
            const text = typeof getSearchText === "function"
                ? getSearchText(record)
                : Object.values(record).join(" ");

            const searchMatches =
                !query ||
                String(text || "")
                    .toLowerCase()
                    .includes(query);

            const filterMatches =
                typeof matchesFilter !== "function" ||
                matchesFilter(record, filter);

            const extraMatches =
                typeof extraFilter !== "function" ||
                extraFilter(record);

            return (
                searchMatches &&
                filterMatches &&
                extraMatches
            );
        });
    }, [
        records,
        search,
        filter,
        getSearchText,
        matchesFilter,
        extraFilter
    ]);

    const handleRefresh = useCallback(async () => {
        try {
            await refreshConnection();
        } finally {
            await refresh();
        }
    }, [refreshConnection, refresh]);

    const clearFilters = () => {
        setSearch("");
        setFilter("all");
    };

    const restricted =
        error?.authenticationError ||
        error?.status === 401 ||
        error?.status === 403;

    const errorType =
        error?.status === 403
            ? "permission"
            : restricted
                ? "session"
                : isOffline
                    ? "offline"
                    : isServerUnavailable
                        ? "server"
                        : "error";

    const renderHeader = () => (
        <View style={styles.header}>
            {!!subtitle && (
                <Text style={styles.description}>
                    {t(subtitle)}
                </Text>
            )}

            {!!notice && (
                typeof notice === "string"
                    ? <InlineFeedback
                        type="info"
                        message={t(notice)}
                      />
                    : notice
            )}

            {(stale || error) && records.length > 0 && (
                <InlineFeedback
                    type="warning"
                    title={t("showingPreviousData")}
                    message={
                        error?.message ||
                        t("staleDataDescription")
                    }
                />
            )}

            {Array.isArray(statistics) &&
                statistics.length > 0 && (
                    <RecordStatistics
                        statistics={statistics.map(item => ({
                            ...item,
                            title: t(
                                item.title ||
                                item.label ||
                                ""
                            )
                        }))}
                    />
                )}

            <AccessibleInput
                label={t("search")}
                placeholder={t(searchKey || "search")}
                value={search}
                onChangeText={setSearch}
                icon="search-outline"
            />

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filters}
            >
                {filters.map(item => (
                    <FilterChip
                        key={item.value}
                        label={
                            item.rawLabel ||
                            t(item.label)
                        }
                        selected={filter === item.value}
                        onPress={() =>
                            setFilter(item.value)
                        }
                    />
                ))}
            </ScrollView>

            {!!filterPanel && (
                typeof filterPanel === "function"
                    ? filterPanel()
                    : filterPanel
            )}

            {(search !== "" || filter !== "all") && (
                <DesignButton
                    title={t("clearFilters")}
                    icon="close-circle-outline"
                    variant="ghost"
                    onPress={clearFilters}
                />
            )}

            <View style={styles.resultRow}>
                <Text style={styles.resultText}>
                    {formatNumber(filteredRecords.length)}
                    {" "}
                    {t("records")}
                </Text>

                <AccessibleIconButton
                    icon="refresh-outline"
                    label={t("refreshData")}
                    loading={refreshing}
                    onPress={handleRefresh}
                />
            </View>

            {!!lastUpdated && (
                <Text style={styles.updated}>
                    {t("lastUpdated")}:{" "}
                    {formatDateTime(lastUpdated)}
                </Text>
            )}
        </View>
    );

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t(title)}
                navigation={navigation}
            />

            {restricted ? (
                <View style={styles.state}>
                    <FeedbackState
                        type={errorType}
                        message={error?.message}
                    />
                </View>
            ) : loading && !data ? (
                <View style={styles.state}>
                    <ListSkeleton count={5}/>
                </View>
            ) : error && !data ? (
                <View style={styles.state}>
                    <FeedbackState
                        type={errorType}
                        message={
                            error?.message ||
                            t(errorKey)
                        }
                        actionLabel={t("tryAgain")}
                        onAction={handleRefresh}
                    />
                </View>
            ) : (
                <FlatList
                    data={filteredRecords}
                    keyExtractor={(item, index) =>
                        String(
                            typeof recordKey === "function"
                                ? recordKey(item)
                                : item[recordKey] ?? index
                        )
                    }
                    renderItem={({ item }) =>
                        renderRecord(item)
                    }
                    ListHeaderComponent={renderHeader()}
                    ListEmptyComponent={
                        <FeedbackState
                            type={
                                search || filter !== "all"
                                    ? "search"
                                    : "empty"
                            }
                            message={
                                search || filter !== "all"
                                    ? t("adjustSearchFilters")
                                    : t(emptyKey)
                            }
                            actionLabel={t("clearFilters")}
                            onAction={clearFilters}
                        />
                    }
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={8}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[colors.blue]}
                            tintColor={colors.blue}
                        />
                    }
                />
            )}
        </ThemedScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        content: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            padding: 16,
            paddingBottom: 32
        },

        header: {
            gap: 14,
            marginBottom: 16
        },

        description: {
            color: colors.muted,
            fontSize: 13,
            lineHeight: 21
        },

        filters: {
            gap: 8,
            paddingVertical: 4
        },

        resultRow: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between"
        },

        resultText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "700"
        },

        updated: {
            color: colors.muted,
            fontSize: 11,
            lineHeight: 18
        },

        state: {
            flex: 1,
            padding: 16
        }
    });
}