import React, {
    useState
} from "react";

import {
    View,
    Text,
    Alert,
    TouchableOpacity,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useInactivity
} from "../context/InactivityContext";

import {
    TIMEOUT_OPTIONS
} from "../services/inactivityService";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedScroll,
    ThemedCard,
    ThemedButton,
    ThemedBanner
} from "../components/ThemedUI";

export default function SessionTimeoutScreen({
    navigation
}) {
    const {
        colors,
        t
    } = usePreferences();

    const {
        timeout,
        updateTimeout
    } = useInactivity();

    const [selected, setSelected] =
        useState(timeout);

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState("");

    const styles = createStyles(colors);

    const handleSave = async () => {
        if (saving) {
            return;
        }

        setSaving(true);
        setError("");

        try {
            await updateTimeout(selected);

            Alert.alert(
                t("sessionTimeout"),
                t("timeoutSaved"),
                [
                    {
                        text: "OK",
                        onPress: () =>
                            navigation.goBack()
                    }
                ]
            );

        } catch {
            setError(
                t("timeoutSaveFailed")
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("sessionTimeout")}
                subtitle={
                    t("sessionTimeoutDescription")
                }
                navigation={navigation}
            />

            <ThemedScroll>
                <ThemedCard>
                    <View style={styles.iconBox}>
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={32}
                            color={colors.blue}
                        />
                    </View>

                    <Text style={styles.heading}>
                        {t("inactivityProtection")}
                    </Text>

                    <Text style={styles.description}>
                        {t("sessionTimeoutDescription")}
                    </Text>
                </ThemedCard>

                <View style={styles.options}>
                    {TIMEOUT_OPTIONS.map(value => (
                        <TouchableOpacity
                            key={value}
                            style={[
                                styles.option,
                                selected === value &&
                                    styles.selectedOption
                            ]}
                            onPress={() =>
                                setSelected(value)
                            }
                            disabled={saving}
                            accessibilityRole="radio"
                            accessibilityState={{
                                checked:
                                    selected === value
                            }}
                        >
                            <Ionicons
                                name="time-outline"
                                size={23}
                                color={colors.blue}
                            />

                            <Text style={styles.optionText}>
                                {t(
                                    "timeoutMinutes",
                                    { count: value }
                                )}
                            </Text>

                            <Ionicons
                                name={
                                    selected === value
                                        ? "radio-button-on"
                                        : "radio-button-off"
                                }
                                size={24}
                                color={
                                    selected === value
                                        ? colors.blue
                                        : colors.muted
                                }
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                <ThemedBanner
                    message={t("timeoutLocalNotice")}
                    type="info"
                />

                {!!error && (
                    <ThemedBanner
                        message={error}
                        type="danger"
                    />
                )}

                <View style={styles.buttonContainer}>
                    <ThemedButton
                        title={t("save")}
                        icon="checkmark-outline"
                        onPress={handleSave}
                        loading={saving}
                        disabled={
                            selected === timeout ||
                            saving
                        }
                    />
                </View>
            </ThemedScroll>
        </ThemedScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        iconBox: {
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 15
        },

        heading: {
            fontSize: 18,
            fontWeight: "800",
            color: colors.text
        },

        description: {
            fontSize: 13,
            color: colors.muted,
            lineHeight: 20,
            marginTop: 8
        },

        options: {
            gap: 10,
            marginVertical: 18
        },

        option: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 17,
            borderRadius: 14,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border
        },

        selectedOption: {
            borderColor: colors.blue,
            backgroundColor: colors.blueLight
        },

        optionText: {
            flex: 1,
            color: colors.text,
            fontSize: 15,
            fontWeight: "600"
        },

        buttonContainer: {
            marginTop: 18
        }
    });
}