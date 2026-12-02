import React, {
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef
} from "react";

import {
    View,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Alert
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    loadReport
} from "../services/reportService";

import {
    presentReport,
    formatReportValue,
    validatePreferredDateRange
} from "../services/reportPresentation";

import {
    exportPreferredPdf,
    exportPreferredCsv
} from "../services/preferredReportExport";

import {
    Screen,
    Card,
    AppText,
    Action,
    Notice,
    SearchField,
    Loading
} from "../components/PreferenceAwareUI";

function ReportChart({
    report,
    preferences
}) {
    const { colors, t } = preferences;

    const [selected, setSelected] = useState(null);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        setSelected(null);
        setExpanded(false);
    }, [report.chart]);

    if (!report.chart.length) {
        return null;
    }

    const maximum = Math.max(
        1,
        ...report.chart.map(item =>
            Math.abs(Number(item.value) || 0)
        )
    );

    const items = expanded
        ? report.chart
        : report.chart.slice(0, 10);

    return (
        <Card>
            <AppText bold size={17}>
                {report.chartTitle}
            </AppText>

            {items.map((item, index) => {
                const value =
                    Number(item.value) || 0;

                const width =
                    Math.abs(value) / maximum * 100;

                return (
                    <TouchableOpacity
                        key={`${item.label}-${index}`}
                        onPress={() =>
                            setSelected(
                                selected === index
                                    ? null
                                    : index
                            )
                        }
                        accessibilityRole="button"
                        style={{
                            paddingVertical: 10
                        }}
                    >
                        <View style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12
                        }}>
                            <AppText
                                size={12}
                                style={{ flex: 1 }}
                            >
                                {item.label}
                            </AppText>

                            <AppText bold size={12}>
                                {formatReportValue(
                                    value,
                                    report.chartType,
                                    preferences
                                )}
                            </AppText>
                        </View>

                        <View style={{
                            height: selected === index
                                ? 15
                                : 10,
                            backgroundColor: colors.border,
                            borderRadius: 8,
                            overflow: "hidden",
                            marginTop: 7
                        }}>
                            <View style={{
                                height: "100%",
                                width: `${width}%`,
                                backgroundColor:
                                    value < 0
                                        ? colors.red
                                        : item.color || colors.blue,
                                borderRadius: 8
                            }}/>
                        </View>

                        {selected === index && (
                            <AppText
                                muted
                                size={12}
                                style={{ marginTop: 6 }}
                            >
                                {item.label}:{" "}
                                {formatReportValue(
                                    value,
                                    report.chartType,
                                    preferences
                                )}
                            </AppText>
                        )}
                    </TouchableOpacity>
                );
            })}

            {report.chart.length > 10 && (
                <Action
                    title={t(
                        expanded
                            ? "showLess"
                            : "showMore"
                    )}
                    onPress={() =>
                        setExpanded(previous => !previous)
                    }
                    outline
                />
            )}
        </Card>
    );
}

export default function ReportDetailsScreen({
    route,
    navigation
}) {
    const preferences = usePreferences();

    const {
        colors,
        t,
        formatCalendarDate,
        formatDateTime
    } = preferences;

    const {
        reportId,
        startDate,
        endDate
    } = route.params || {};

    const [rawReport, setRawReport] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState("");

    const version = useRef(0);
    const exportLock = useRef(false);

    const load = useCallback(async (refresh = false) => {
        const request = ++version.current;

        if (refresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            if (
                !reportId ||
                !validatePreferredDateRange(
                    startDate,
                    endDate,
                    preferences.preferences.timeZone
                )
            ) {
                throw new Error("invalidDateRange");
            }

            const result = await loadReport(
                reportId,
                startDate,
                endDate
            );

            if (
                !result ||
                !Array.isArray(result.rows) ||
                !Array.isArray(result.columns) ||
                !Array.isArray(result.metrics) ||
                !Array.isArray(result.chart)
            ) {
                throw new Error(
                    "invalidRecordResponse"
                );
            }

            if (request === version.current) {
                setRawReport(result);
            }

        } catch (err) {
            if (request === version.current) {
                setError(err.message);
            }

        } finally {
            if (request === version.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, [
        reportId,
        startDate,
        endDate,
        preferences.preferences.timeZone
    ]);

    useEffect(() => {
        setRawReport(null);
        load();

        return () => {
            version.current += 1;
        };
    }, [load]);

    const report = useMemo(
        () => presentReport(
            rawReport,
            preferences
        ),
        [
            rawReport,
            t,
            preferences.locale,
            formatCalendarDate
        ]
    );

    const filteredRows = useMemo(() => {
        if (!report) return [];

        const query =
            search.trim().toLowerCase();

        return report.rows.filter(row =>
            report.columns.some(column =>
                formatReportValue(
                    row[column.key],
                    column.type,
                    preferences
                ).toLowerCase().includes(query)
            )
        );
    }, [
        report,
        search,
        preferences.locale,
        formatCalendarDate
    ]);

    const performExport = async type => {
        if (
            exportLock.current ||
            !rawReport ||
            error ||
            loading ||
            refreshing
        ) {
            return;
        }

        exportLock.current = true;
        setExporting(true);

        try {
            if (type === "pdf") {
                await exportPreferredPdf(
                    rawReport,
                    preferences
                );
            } else {
                await exportPreferredCsv(
                    rawReport,
                    preferences
                );
            }

        } catch (err) {
            Alert.alert(
                t("error"),
                err.message
            );

        } finally {
            exportLock.current = false;
            setExporting(false);
        }
    };

    const confirmExport = type => {
        Alert.alert(
            t(
                type === "pdf"
                    ? "exportPdf"
                    : "exportCsv"
            ),
            `${t("confidential")}\n\n${t("totalRecords")}: ${rawReport?.rows.length || 0}`,
            [
                {
                    text: t("cancel"),
                    style: "cancel"
                },
                {
                    text: t("export"),
                    onPress: () =>
                        performExport(type)
                }
            ]
        );
    };

    const renderHeader = () => (
        <>
            {!!error && (
                <Notice
                    message={t(error)}
                    danger
                />
            )}

            <Card>
                <AppText bold size={20}>
                    {report.title}
                </AppText>

                <AppText
                    muted
                    size={12}
                    style={{ marginTop: 8 }}
                >
                    {report.snapshot
                        ? t("currentSnapshot")
                        : `${formatCalendarDate(report.startDate)} — ${formatCalendarDate(report.endDate)}`}
                </AppText>

                <AppText
                    muted
                    size={12}
                    style={{ marginTop: 6 }}
                >
                    {t("generatedAt")}:{" "}
                    {formatDateTime(report.generatedAt)}
                </AppText>
            </Card>

            <View style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between"
            }}>
                {report.metrics.map((metric, index) => (
                    <Card
                        key={index}
                        style={{ width: "48.5%" }}
                    >
                        <AppText muted size={12}>
                            {metric.label}
                        </AppText>

                        <AppText
                            bold
                            size={20}
                            style={{
                                marginTop: 9,
                                color: colors.blue
                            }}
                        >
                            {formatReportValue(
                                metric.value,
                                metric.type,
                                preferences
                            )}
                        </AppText>
                    </Card>
                ))}
            </View>

            <ReportChart
                report={report}
                preferences={preferences}
            />

            {!!report.note && (
                <Notice message={report.note} />
            )}

            <View style={{
                flexDirection: "row",
                gap: 10,
                marginBottom: 12
            }}>
                <View style={{ flex: 1 }}>
                    <Action
                        title={t("exportPdf")}
                        icon="document-text-outline"
                        disabled={
                            exporting ||
                            refreshing ||
                            Boolean(error)
                        }
                        onPress={() =>
                            confirmExport("pdf")
                        }
                    />
                </View>

                <View style={{ flex: 1 }}>
                    <Action
                        title={t("exportCsv")}
                        icon="grid-outline"
                        disabled={
                            exporting ||
                            refreshing ||
                            Boolean(error)
                        }
                        onPress={() =>
                            confirmExport("csv")
                        }
                        outline
                    />
                </View>
            </View>

            <AppText
                bold
                size={18}
                style={{ marginBottom: 12 }}
            >
                {t("detailedRecords")}
            </AppText>

            <SearchField
                value={search}
                onChangeText={setSearch}
                placeholder={t("searchRecords")}
            />

            <AppText
                muted
                size={12}
                style={{ marginBottom: 12 }}
            >
                {t("recordsFound", {
                    count: filteredRows.length
                })}
            </AppText>
        </>
    );

    const renderRecord = ({ item }) => (
        <Card>
            {report.columns.map((column, index) => (
                <View
                    key={column.key}
                    style={{
                        flexDirection: "row",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        paddingVertical: 8,
                        gap: 12,
                        borderBottomWidth:
                            index === report.columns.length - 1
                                ? 0
                                : 1,
                        borderBottomColor: colors.border
                    }}
                >
                    <AppText
                        muted
                        size={12}
                        style={{ flex: 1 }}
                    >
                        {column.label}
                    </AppText>

                    <AppText
                        bold
                        size={12}
                        style={{
                            flex: 1,
                            textAlign: "right"
                        }}
                    >
                        {formatReportValue(
                            item[column.key],
                            column.type,
                            preferences
                        )}
                    </AppText>
                </View>
            ))}
        </Card>
    );

    return (
        <Screen
            title={
                report?.title ||
                t("reportDetails")
            }
            navigation={navigation}
            onRefresh={() => load(true)}
        >
            {loading ? (
                <Loading />
            ) : !report ? (
                <View style={{ padding: 16 }}>
                    <Notice
                        message={t(
                            error ||
                            "invalidRecordResponse"
                        )}
                        danger
                    />

                    <Action
                        title={t("retry")}
                        onPress={() => load()}
                    />
                </View>
            ) : (
                <FlatList
                    data={filteredRows}
                    keyExtractor={(item, index) =>
                        String(index)
                    }
                    renderItem={renderRecord}
                    ListHeaderComponent={renderHeader()}
                    ListEmptyComponent={
                        <Card>
                            <AppText muted>
                                {t("noRecords")}
                            </AppText>
                        </Card>
                    }
                    contentContainerStyle={{
                        padding: 16,
                        paddingBottom: 35
                    }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => load(true)}
                            colors={[colors.blue]}
                            tintColor={colors.blue}
                        />
                    }
                    keyboardShouldPersistTaps="handled"
                />
            )}
        </Screen>
    );
}