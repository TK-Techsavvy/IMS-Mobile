
import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    PreferenceLayout,
    PreferenceOption,
    PreferenceNotice,
    PreviewCard,
    usePreferenceSelection
} from "../components/PreferenceUI";

const APPEARANCE_OPTIONS = [
    {
        value: "light",
        icon: "sunny-outline",
        description: "Use a bright application appearance"
    },
    {
        value: "dark",
        icon: "moon-outline",
        description: "Use a darker application appearance"
    },
    {
        value: "system",
        icon: "phone-portrait-outline",
        description: "Follow your device appearance settings"
    }
];

export default function AppearanceScreen({
    navigation
}) {
    const {
        preferences,
        colors,
        isDark,
        t
    } = usePreferences();

    const selectPreference =
        usePreferenceSelection();

    return (
        <PreferenceLayout
            title={t("appearance")}
            navigation={navigation}
        >
            {APPEARANCE_OPTIONS.map(option => (
                <PreferenceOption
                    key={option.value}
                    title={t(option.value)}
                    subtitle={option.description}
                    icon={option.icon}
                    selected={
                        preferences.appearance ===
                        option.value
                    }
                    onPress={() =>
                        selectPreference(
                            "appearance",
                            option.value
                        )
                    }
                />
            ))}

            <PreviewCard>
                <View style={[
                    styles.previewHeader,
                    {
                        backgroundColor: colors.primary
                    }
                ]}>
                    <Ionicons
                        name="medical"
                        size={23}
                        color="#FFFFFF"
                    />

                    <Text style={{
                        color: "#FFFFFF",
                        fontSize: 17,
                        fontWeight: "700"
                    }}>
                        IMS Mobile
                    </Text>

                    <Ionicons
                        name={
                            isDark
                                ? "moon"
                                : "sunny"
                        }
                        size={21}
                        color="#FFFFFF"
                    />
                </View>

                <View style={[
                    styles.previewBody,
                    {
                        backgroundColor: colors.background
                    }
                ]}>
                    <Text style={{
                        color: colors.text,
                        fontSize: 16,
                        fontWeight: "700",
                        marginBottom: 12
                    }}>
                        {t("inventoryOverview")}
                    </Text>

                    <View style={[
                        styles.statCard,
                        {
                            backgroundColor: colors.surface,
                            borderColor: colors.border
                        }
                    ]}>
                        <Ionicons
                            name="cube-outline"
                            size={27}
                            color={colors.green}
                        />

                        <Text style={{
                            color: colors.green,
                            fontSize: 29,
                            fontWeight: "800",
                            marginVertical: 8
                        }}>
                            24,580
                        </Text>

                        <Text style={{
                            color: colors.text,
                            fontWeight: "600"
                        }}>
                            {t("totalStock")}
                        </Text>
                    </View>

                    <View style={[
                        styles.previewButton,
                        {
                            backgroundColor: colors.blue
                        }
                    ]}>
                        <Text style={{
                            color: isDark
                                ? "#0F172A"
                                : "#FFFFFF",
                            fontWeight: "700"
                        }}>
                            {t("medicines")}
                        </Text>
                    </View>

                    <Text style={{
                        color: colors.muted,
                        fontSize: 11,
                        marginTop: 12
                    }}>
                        Sample data
                    </Text>
                </View>
            </PreviewCard>

            <PreferenceNotice
                message="Appearance changes are applied immediately to screens connected to the application theme. System mode follows your phone's appearance."
            />
        </PreferenceLayout>
    );
}

const styles = StyleSheet.create({
    previewHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 15,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12
    },
    previewBody: {
        padding: 15,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12
    },
    statCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 17
    },
    previewButton: {
        alignItems: "center",
        padding: 13,
        borderRadius: 9,
        marginTop: 15
    }
});
