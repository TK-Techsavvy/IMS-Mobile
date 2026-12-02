import React, {
    useState,
    useCallback
} from "react";

import {
    View,
    Switch,
    ScrollView,
    Alert
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    getAccountSettings,
    saveAccountSettings
} from "../services/accountService";

import {
    Screen,
    Card,
    AppText,
    Action,
    Notice,
    Loading
} from "../components/PreferenceAwareUI";

export default function NotificationSettingsScreen({
    navigation,
    user
}) {
    const { colors, t } = usePreferences();

    const [settings, setSettings] = useState(null);
    const [original, setOriginal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result =
                await getAccountSettings(user);

            setSettings(result);
            setOriginal(result);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const changed =
        settings &&
        original &&
        (
            settings.email_notifications !==
                original.email_notifications ||
            settings.push_notifications !==
                original.push_notifications
        );

    const update = (key, value) => {
        setSettings(previous => ({
            ...previous,
            [key]: value
        }));
    };

    const save = async () => {
        if (!settings || saving) return;

        setSaving(true);
        setError("");

        try {
            const result =
                await saveAccountSettings(
                    user,
                    settings
                );

            setSettings(result);
            setOriginal(result);

            Alert.alert(
                t("notificationPreferences"),
                t("preferencesSaved")
            );

        } catch (err) {
            setError(err.message);

        } finally {
            setSaving(false);
        }
    };

    return (
        <Screen
            title={t("notificationPreferences")}
            navigation={navigation}
        >
            {loading ? (
                <Loading />
            ) : (
                <ScrollView
                    contentContainerStyle={{
                        padding: 16
                    }}
                >
                    {!!error && (
                        <Notice
                            message={error}
                            danger
                        />
                    )}

                    {!settings ? (
                        <Action
                            title={t("retry")}
                            onPress={load}
                        />
                    ) : (
                        <>
                            <Notice
                                message={t("deliveryNotice")}
                            />

                            <Card>
                                {[
                                    [
                                        "emailNotifications",
                                        "email_notifications"
                                    ],
                                    [
                                        "pushNotifications",
                                        "push_notifications"
                                    ]
                                ].map(([label, key]) => (
                                    <View
                                        key={key}
                                        style={{
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            paddingVertical: 15,
                                            gap: 12
                                        }}
                                    >
                                        <AppText
                                            bold
                                            style={{ flex: 1 }}
                                        >
                                            {t(label)}
                                        </AppText>

                                        <Switch
                                            value={Boolean(settings[key])}
                                            disabled={saving}
                                            onValueChange={value =>
                                                update(key, value)
                                            }
                                            trackColor={{
                                                false: colors.border,
                                                true: colors.blue
                                            }}
                                            thumbColor="#FFFFFF"
                                        />
                                    </View>
                                ))}
                            </Card>

                            <Action
                                title={
                                    saving
                                        ? t("loading")
                                        : t("save")
                                }
                                icon="save-outline"
                                disabled={!changed || saving}
                                onPress={save}
                            />

                            <Action
                                title={t("cancel")}
                                disabled={!changed || saving}
                                onPress={() =>
                                    setSettings(original)
                                }
                                outline
                            />

                            <Card>
                                <AppText bold size={16}>
                                    {t("inAppNotifications")}
                                </AppText>

                                <Action
                                    title={t("notifications")}
                                    icon="notifications-outline"
                                    onPress={() =>
                                        navigation.navigate(
                                            "Notifications"
                                        )
                                    }
                                    outline
                                />
                            </Card>
                        </>
                    )}
                </ScrollView>
            )}
        </Screen>
    );
}