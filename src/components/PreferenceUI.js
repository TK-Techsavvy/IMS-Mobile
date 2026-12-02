
import React from "react";

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

export function PreferenceLayout({
    title,
    subtitle,
    navigation,
    children
}) {
    const { colors, storageError } = usePreferences();

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: colors.primary
            }}
            edges={["top", "bottom"]}
        >
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                    accessibilityLabel="Go back"
                >
                    <Ionicons
                        name="arrow-back"
                        size={25}
                        color="#FFFFFF"
                    />
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                    <Text style={styles.headerTitle}>
                        {title}
                    </Text>

                    {!!subtitle && (
                        <Text style={styles.headerSubtitle}>
                            {subtitle}
                        </Text>
                    )}
                </View>
            </View>

            <ScrollView
                style={{
                    flex: 1,
                    backgroundColor: colors.background
                }}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {!!storageError && (
                    <Text style={{
                        color: colors.red,
                        marginBottom: 15
                    }}>
                        {storageError}
                    </Text>
                )}

                {children}
            </ScrollView>
        </SafeAreaView>
    );
}

export function PreferenceOption({
    title,
    subtitle,
    icon = "settings-outline",
    selected,
    onPress
}) {
    const { colors } = usePreferences();

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[
                styles.option,
                {
                    backgroundColor: selected
                        ? colors.blueLight
                        : colors.surface,

                    borderColor: selected
                        ? colors.blue
                        : colors.border
                }
            ]}
        >
            <View style={[
                styles.iconBox,
                {
                    backgroundColor: colors.blueLight
                }
            ]}>
                <Ionicons
                    name={icon}
                    size={24}
                    color={colors.blue}
                />
            </View>

            <View style={{ flex: 1 }}>
                <Text style={[
                    styles.optionTitle,
                    { color: colors.text }
                ]}>
                    {title}
                </Text>

                {!!subtitle && (
                    <Text style={[
                        styles.optionSubtitle,
                        { color: colors.muted }
                    ]}>
                        {subtitle}
                    </Text>
                )}
            </View>

            <Ionicons
                name={
                    selected
                        ? "radio-button-on"
                        : "radio-button-off"
                }
                size={24}
                color={
                    selected
                        ? colors.blue
                        : colors.muted
                }
            />
        </TouchableOpacity>
    );
}

export function PreviewCard({
    title,
    children
}) {
    const { colors, t } = usePreferences();

    return (
        <View style={[
            styles.preview,
            {
                backgroundColor: colors.surface,
                borderColor: colors.border
            }
        ]}>
            <Text style={{
                color: colors.muted,
                fontSize: 12,
                fontWeight: "600",
                marginBottom: 15
            }}>
                {title || t("preview")}
            </Text>

            {children}
        </View>
    );
}

export function PreferenceNotice({ message }) {
    const { colors } = usePreferences();

    return (
        <View style={[
            styles.notice,
            {
                backgroundColor: colors.blueLight
            }
        ]}>
            <Ionicons
                name="information-circle-outline"
                size={23}
                color={colors.blue}
            />

            <Text style={{
                flex: 1,
                color: colors.text,
                fontSize: 12,
                lineHeight: 19
            }}>
                {message}
            </Text>
        </View>
    );
}

export function usePreferenceSelection() {
    const { updatePreference } = usePreferences();

    return async (key, value) => {
        try {
            await updatePreference(key, value);
        } catch {
            Alert.alert(
                "Storage Error",
                "Your preference was applied but could not be saved permanently."
            );
        }
    };
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 18,
        gap: 13
    },
    backButton: {
        padding: 6
    },
    headerTitle: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "800"
    },
    headerSubtitle: {
        color: "#DCEBFA",
        fontSize: 12,
        marginTop: 5
    },
    content: {
        padding: 16,
        paddingBottom: 35
    },
    option: {
        flexDirection: "row",
        alignItems: "center",
        gap: 13,
        borderWidth: 1,
        borderRadius: 13,
        padding: 15,
        marginBottom: 12,
        minHeight: 78
    },
    iconBox: {
        width: 45,
        height: 45,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center"
    },
    optionTitle: {
        fontSize: 15,
        fontWeight: "700"
    },
    optionSubtitle: {
        fontSize: 12,
        lineHeight: 18,
        marginTop: 5
    },
    preview: {
        borderWidth: 1,
        borderRadius: 15,
        padding: 19,
        marginTop: 15,
        marginBottom: 20
    },
    notice: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        borderRadius: 12,
        padding: 14,
        marginVertical: 12
    }
});
