
import React from "react";

import {
    View,
    Text
} from "react-native";

import {
    usePreferences,
    DATE_FORMATS
} from "../context/PreferencesContext";

import {
    PreferenceLayout,
    PreferenceOption,
    PreferenceNotice,
    PreviewCard,
    usePreferenceSelection
} from "../components/PreferenceUI";

const SAMPLE_DATE = "2026-11-30";

const FORMAT_DESCRIPTIONS = {
    "DD/MM/YYYY": "Day / Month / Year",
    "MM/DD/YYYY": "Month / Day / Year",
    "YYYY-MM-DD": "Year - Month - Day",
    "DD-MM-YYYY": "Day - Month - Year"
};

function createExample(pattern) {
    const [year, month, day] =
        SAMPLE_DATE.split("-");

    return pattern
        .replace("YYYY", year)
        .replace("MM", month)
        .replace("DD", day);
}

export default function DateFormatScreen({
    navigation
}) {
    const {
        preferences,
        colors,
        t,
        formatDate,
        formatCalendarDate
    } = usePreferences();

    const selectPreference =
        usePreferenceSelection();

    return (
        <PreferenceLayout
            title={t("dateFormat")}
            navigation={navigation}
        >
            {DATE_FORMATS.map(pattern => (
                <PreferenceOption
                    key={pattern}
                    title={pattern}
                    subtitle={
                        `${FORMAT_DESCRIPTIONS[pattern]}\n` +
                        createExample(pattern)
                    }
                    icon="calendar-outline"
                    selected={
                        preferences.dateFormat === pattern
                    }
                    onPress={() =>
                        selectPreference(
                            "dateFormat",
                            pattern
                        )
                    }
                />
            ))}

            <PreviewCard>
                <Text style={{
                    color: colors.muted,
                    fontSize: 13
                }}>
                    Today's Date
                </Text>

                <Text style={{
                    color: colors.blue,
                    fontSize: 28,
                    fontWeight: "800",
                    marginTop: 8
                }}>
                    {formatDate(new Date())}
                </Text>

                <View style={{
                    height: 1,
                    backgroundColor: colors.border,
                    marginVertical: 18
                }}/>

                <Text style={{
                    color: colors.muted,
                    fontSize: 13
                }}>
                    Medicine Expiry Date (Example)
                </Text>

                <Text style={{
                    color: colors.text,
                    fontSize: 22,
                    fontWeight: "700",
                    marginTop: 8
                }}>
                    {formatCalendarDate(SAMPLE_DATE)}
                </Text>

                <View style={{
                    height: 1,
                    backgroundColor: colors.border,
                    marginVertical: 18
                }}/>

                <Text style={{
                    color: colors.muted,
                    fontSize: 13
                }}>
                    Purchase Order Date (Example)
                </Text>

                <Text style={{
                    color: colors.text,
                    fontSize: 22,
                    fontWeight: "700",
                    marginTop: 8
                }}>
                    {formatCalendarDate("2026-10-15")}
                </Text>
            </PreviewCard>

            <PreferenceNotice
                message="Changing the date format only affects displayed dates. It does not modify medicine expiry dates, purchase order dates or database records."
            />
        </PreferenceLayout>
    );
}
