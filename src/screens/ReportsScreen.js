import React, {
    useState,
    useMemo,
    useEffect
} from "react";

import {
    View,
    ScrollView,
    TextInput,
    Alert
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    REPORT_TYPES
} from "../utils/reportUtils";

import {
    translateReportLabel,
    getPreferredDateRange,
    validatePreferredDateRange
} from "../services/reportPresentation";

import {
    Screen,
    Card,
    AppText,
    SearchField,
    Chip,
    Action,
    Notice
} from "../components/PreferenceAwareUI";

export default function ReportsScreen({
    navigation
}) {
    const {
        colors,
        t,
        preferences,
        formatCalendarDate
    } = usePreferences();

    const [search, setSearch] = useState("");
    const [period, setPeriod] = useState(30);

    const [range, setRange] = useState(
        () => getPreferredDateRange(
            30,
            preferences.timeZone
        )
    );

    useEffect(() => {
        if (period !== "custom") {
            setRange(
                getPreferredDateRange(
                    period,
                    preferences.timeZone
                )
            );
        }
    }, [period, preferences.timeZone]);

    const reports = useMemo(() => {
        const query = search.trim().toLowerCase();

        return REPORT_TYPES.map(report => ({
            ...report,
            translatedTitle: translateReportLabel(
                report.title,
                t
            )
        })).filter(report =>
            [
                report.title,
                report.translatedTitle,
                report.description,
                report.group
            ].join(" ").toLowerCase().includes(query)
        );
    }, [search, t]);

    const openReport = report => {
        if (
            !validatePreferredDateRange(
                range.startDate,
                range.endDate,
                preferences.timeZone
            )
        ) {
            Alert.alert(
                t("error"),
                t("invalidDateRange")
            );

            return;
        }

        navigation.navigate(
            "ReportDetails",
            {
                reportId: report.id,
                startDate: range.startDate,
                endDate: range.endDate
            }
        );
    };

    const inputStyle = {
        backgroundColor: colors.input,
        borderWidth: 1,
        borderColor: colors.border,
        color: colors.text,
        borderRadius: 10,
        padding: 12,
        marginVertical: 8
    };

    return (
        <Screen
            title={t("reports")}
            subtitle={t("analytics")}
            navigation={navigation}
        >
            <ScrollView
                contentContainerStyle={{
                    padding: 16,
                    paddingBottom: 35
                }}
                keyboardShouldPersistTaps="handled"
            >
                <Card>
                    <AppText bold size={17}>
                        {t("reportingPeriod")}
                    </AppText>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={{ marginVertical: 12 }}
                    >
                        {[
                            [7, t("last7Days")],
                            [30, t("last30Days")],
                            [90, "90"],
                            ["custom", t("customRange")]
                        ].map(([value, label]) => (
                            <Chip
                                key={String(value)}
                                label={label}
                                selected={period === value}
                                onPress={() =>
                                    setPeriod(value)
                                }
                            />
                        ))}
                    </ScrollView>

                    {period === "custom" ? (
                        <>
                            <AppText muted>
                                {t("startDate")}
                            </AppText>

                            <TextInput
                                value={range.startDate}
                                placeholder="YYYY-MM-DD"
                                placeholderTextColor={colors.muted}
                                maxLength={10}
                                style={inputStyle}
                                onChangeText={value =>
                                    setRange(previous => ({
                                        ...previous,
                                        startDate: value
                                    }))
                                }
                            />

                            <AppText muted>
                                {t("endDate")}
                            </AppText>

                            <TextInput
                                value={range.endDate}
                                placeholder="YYYY-MM-DD"
                                placeholderTextColor={colors.muted}
                                maxLength={10}
                                style={inputStyle}
                                onChangeText={value =>
                                    setRange(previous => ({
                                        ...previous,
                                        endDate: value
                                    }))
                                }
                            />
                        </>
                    ) : (
                        <AppText>
                            {formatCalendarDate(range.startDate)}
                            {" — "}
                            {formatCalendarDate(range.endDate)}
                        </AppText>
                    )}
                </Card>

                <SearchField
                    value={search}
                    onChangeText={setSearch}
                    placeholder={t("searchReports")}
                />

                {["Inventory", "Procurement"].map(group => {
                    const items = reports.filter(
                        report => report.group === group
                    );

                    if (!items.length) return null;

                    return (
                        <View key={group}>
                            <AppText
                                bold
                                size={18}
                                style={{
                                    marginVertical: 13
                                }}
                            >
                                {translateReportLabel(group, t)}
                            </AppText>

                            <View style={{
                                flexDirection: "row",
                                flexWrap: "wrap",
                                justifyContent: "space-between"
                            }}>
                                {items.map(report => (
                                    <Card
                                        key={report.id}
                                        style={{
                                            width: "48.5%"
                                        }}
                                        onPress={() =>
                                            openReport(report)
                                        }
                                    >
                                        <View style={{
                                            width: 48,
                                            height: 48,
                                            borderRadius: 12,
                                            backgroundColor: colors.blueLight,
                                            alignItems: "center",
                                            justifyContent: "center",
                                            marginBottom: 12
                                        }}>
                                            <Ionicons
                                                name={report.icon}
                                                size={25}
                                                color={colors.blue}
                                            />
                                        </View>

                                        <AppText bold>
                                            {report.translatedTitle}
                                        </AppText>

                                        <AppText
                                            muted
                                            size={12}
                                            style={{
                                                marginVertical: 8
                                            }}
                                        >
                                            {report.description}
                                        </AppText>

                                        {!!report.snapshot && (
                                            <AppText
                                                muted
                                                size={10}
                                            >
                                                {t("currentSnapshot")}
                                            </AppText>
                                        )}

                                        <AppText
                                            bold
                                            size={12}
                                            style={{
                                                color: colors.blue,
                                                marginTop: 10
                                            }}
                                        >
                                            {t("viewReport")}
                                        </AppText>
                                    </Card>
                                ))}
                            </View>
                        </View>
                    );
                })}

                {!reports.length && (
                    <Notice message={t("noRecords")} />
                )}
            </ScrollView>
        </Screen>
    );
}