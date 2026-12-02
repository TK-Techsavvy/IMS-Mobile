
import React, {
    useState,
    useEffect,
    useMemo
} from "react";

import {
    View,
    Text,
    TextInput,
    StyleSheet
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences,
    TIME_ZONES
} from "../context/PreferencesContext";

import {
    PreferenceLayout,
    PreferenceOption,
    PreferenceNotice,
    PreviewCard,
    usePreferenceSelection
} from "../components/PreferenceUI";

function getZoneTime(date, timeZone) {
    try {
        return new Intl.DateTimeFormat(
            "en-GB",
            {
                timeZone,
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23"
            }
        ).format(date);
    } catch {
        return "Unavailable";
    }
}

export default function TimeZoneScreen({
    navigation
}) {
    const {
        preferences,
        colors,
        t,
        formatDate,
        formatTime
    } = usePreferences();

    const selectPreference =
        usePreferenceSelection();

    const [search, setSearch] = useState("");
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const filteredZones = useMemo(() => {
        const query = search
            .trim()
            .toLowerCase();

        return TIME_ZONES.filter(zone =>
            zone.label.toLowerCase().includes(query) ||
            zone.value.toLowerCase().includes(query)
        );
    }, [search]);

    const selectedZone = TIME_ZONES.find(
        zone =>
            zone.value === preferences.timeZone
    );

    return (
        <PreferenceLayout
            title={t("timeZone")}
            navigation={navigation}
        >
            <View style={[
                styles.clockCard,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                }
            ]}>
                <Ionicons
                    name="time-outline"
                    size={35}
                    color={colors.blue}
                />

                <Text style={{
                    color: colors.text,
                    fontSize: 15,
                    fontWeight: "700",
                    marginTop: 10
                }}>
                    {selectedZone?.label ||
                        preferences.timeZone}
                </Text>

                <Text style={{
                    color: colors.blue,
                    fontSize: 43,
                    fontWeight: "800",
                    marginVertical: 12
                }}>
                    {formatTime(now)}
                </Text>

                <Text style={{
                    color: colors.muted,
                    fontSize: 14
                }}>
                    {formatDate(now)}
                </Text>

                <Text style={{
                    color: colors.muted,
                    fontSize: 12,
                    marginTop: 9
                }}>
                    {preferences.timeZone}
                </Text>
            </View>

            <View style={[
                styles.searchContainer,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                }
            ]}>
                <Ionicons
                    name="search-outline"
                    size={22}
                    color={colors.muted}
                />

                <TextInput
                    style={[
                        styles.searchInput,
                        { color: colors.text }
                    ]}
                    value={search}
                    onChangeText={setSearch}
                    placeholder={t("search")}
                    placeholderTextColor={colors.muted}
                    autoCorrect={false}
                />

                {!!search && (
                    <Ionicons
                        name="close-circle"
                        size={22}
                        color={colors.muted}
                        onPress={() => setSearch("")}
                    />
                )}
            </View>

            {filteredZones.map(zone => (
                <PreferenceOption
                    key={zone.value}
                    title={zone.label}
                    subtitle={
                        `${zone.value}\n` +
                        getZoneTime(now, zone.value)
                    }
                    icon="globe-outline"
                    selected={
                        preferences.timeZone ===
                        zone.value
                    }
                    onPress={() =>
                        selectPreference(
                            "timeZone",
                            zone.value
                        )
                    }
                />
            ))}

            {filteredZones.length === 0 && (
                <Text style={{
                    color: colors.muted,
                    textAlign: "center",
                    padding: 25
                }}>
                    No matching time zones found.
                </Text>
            )}

            <PreviewCard title="Timestamp Preview">
                <Text style={{
                    color: colors.muted,
                    fontSize: 13
                }}>
                    Current application time
                </Text>

                <Text style={{
                    color: colors.text,
                    fontSize: 21,
                    fontWeight: "700",
                    marginTop: 10
                }}>
                    {formatDate(now)} {formatTime(now)}
                </Text>
            </PreviewCard>

            <PreferenceNotice
                message="Your selected time zone controls displayed timestamps. Inventory expiry dates remain calendar dates, and changing your time zone does not alter stored database timestamps."
            />
        </PreferenceLayout>
    );
}

const styles = StyleSheet.create({
    clockCard: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        marginBottom: 20
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        minHeight: 52,
        marginBottom: 18
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 13
    }
});
