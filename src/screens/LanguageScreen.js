
import React from "react";

import {
    View,
    Text
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    LANGUAGES
} from "../localization/translations";

import {
    PreferenceLayout,
    PreferenceOption,
    PreferenceNotice,
    PreviewCard,
    usePreferenceSelection
} from "../components/PreferenceUI";

const DESCRIPTIONS = {
    en: "English (South Africa)",
    zu: "IsiZulu (Ningizimu Afrika)",
    st: "Sesotho (Afrika Borwa)"
};

export default function LanguageScreen({
    navigation
}) {
    const {
        preferences,
        colors,
        t
    } = usePreferences();

    const selectPreference =
        usePreferenceSelection();

    return (
        <PreferenceLayout
            title={t("language")}
            navigation={navigation}
        >
            {LANGUAGES.map(language => (
                <PreferenceOption
                    key={language.value}
                    title={language.label}
                    subtitle={
                        DESCRIPTIONS[language.value]
                    }
                    icon="language-outline"
                    selected={
                        preferences.language ===
                        language.value
                    }
                    onPress={() =>
                        selectPreference(
                            "language",
                            language.value
                        )
                    }
                />
            ))}

            <PreviewCard>
                <Text style={{
                    color: colors.text,
                    fontSize: 19,
                    fontWeight: "700"
                }}>
                    {t("inventoryOverview")}
                </Text>

                <View style={{
                    backgroundColor: colors.background,
                    borderRadius: 12,
                    padding: 17,
                    marginTop: 15
                }}>
                    <Text style={{
                        color: colors.muted,
                        fontSize: 13
                    }}>
                        {t("totalMedicines")}
                    </Text>

                    <Text style={{
                        color: colors.blue,
                        fontSize: 32,
                        fontWeight: "800",
                        marginTop: 8
                    }}>
                        248
                    </Text>
                </View>

                <Text style={{
                    color: colors.muted,
                    fontSize: 11,
                    marginTop: 12
                }}>
                    Sample data
                </Text>
            </PreviewCard>

            <PreferenceNotice
                message="Your language preference is saved automatically. Translated interface elements update immediately."
            />
        </PreferenceLayout>
    );
}
