import React from "react";

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    useNavigation
} from "@react-navigation/native";

import {
    useSession
} from "../context/SessionContext";

import {
    useInactivity
} from "../context/InactivityContext";

import {
    usePreferences
} from "../context/PreferencesContext";

function SecurityRow({
    styles,
    colors,
    icon,
    title,
    subtitle,
    success = false,
    onPress
}) {
    const content = (
        <>
            <View
                style={[
                    styles.iconBox,
                    success && {
                        backgroundColor:
                            colors.greenLight
                    }
                ]}
            >
                <Ionicons
                    name={icon}
                    size={23}
                    color={
                        success
                            ? colors.green
                            : colors.blue
                    }
                />
            </View>

            <View style={styles.content}>
                <Text style={styles.label}>
                    {title}
                </Text>

                {!!subtitle && (
                    <Text style={styles.subtitle}>
                        {subtitle}
                    </Text>
                )}
            </View>

            {onPress ? (
                <Ionicons
                    name="chevron-forward"
                    size={19}
                    color={colors.muted}
                />
            ) : success ? (
                <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.green}
                />
            ) : null}
        </>
    );

    if (onPress) {
        return (
            <TouchableOpacity
                style={styles.row}
                onPress={onPress}
                accessibilityRole="button"
            >
                {content}
            </TouchableOpacity>
        );
    }

    return (
        <View style={styles.row}>
            {content}
        </View>
    );
}

export default function SessionSecurityCard() {
    const navigation = useNavigation();

    const {
        colors,
        t,
        formatDateTime
    } = usePreferences();

    const {
        isAuthenticated,
        expiresAt
    } = useSession();

    const {
        timeout,
        ready
    } = useInactivity();

    const styles = createStyles(colors);

    if (!isAuthenticated) {
        return null;
    }

    return (
        <View style={styles.container}>
            <View style={styles.heading}>
                <Text style={styles.title}>
                    {t("sessionSecurity")}
                </Text>

                <Ionicons
                    name="shield-checkmark-outline"
                    size={24}
                    color={colors.blue}
                />
            </View>

            <View style={styles.card}>
                <SecurityRow
                    styles={styles}
                    colors={colors}
                    icon="shield-checkmark"
                    title={t("sessionActive")}
                    subtitle={t("sessionProtected")}
                    success
                />

                <View style={styles.divider}/>

                <SecurityRow
                    styles={styles}
                    colors={colors}
                    icon="time-outline"
                    title={t("sessionExpiresAt")}
                    subtitle={
                        expiresAt
                            ? formatDateTime(
                                new Date(expiresAt)
                            )
                            : "—"
                    }
                />

                <View style={styles.divider}/>

                <SecurityRow
                    styles={styles}
                    colors={colors}
                    icon="phone-portrait-outline"
                    title={t("persistentLogin")}
                    success
                />

                <View style={styles.divider}/>

                <SecurityRow
                    styles={styles}
                    colors={colors}
                    icon="hourglass-outline"
                    title={t("sessionTimeout")}
                    subtitle={
                        ready
                            ? t(
                                "timeoutMinutes",
                                { count: timeout }
                            )
                            : t("loading")
                    }
                    onPress={() =>
                        navigation.navigate(
                            "SessionTimeout"
                        )
                    }
                />
            </View>
        </View>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        container: {
            marginBottom: 23
        },

        heading: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12
        },

        title: {
            color: colors.text,
            fontSize: 17,
            fontWeight: "800"
        },

        card: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 15,
            padding: 14
        },

        row: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            paddingVertical: 9
        },

        iconBox: {
            width: 44,
            height: 44,
            borderRadius: 13,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.blueLight
        },

        content: {
            flex: 1
        },

        label: {
            fontSize: 14,
            fontWeight: "700",
            color: colors.text
        },

        subtitle: {
            fontSize: 12,
            lineHeight: 18,
            color: colors.muted,
            marginTop: 4
        },

        divider: {
            height: 1,
            backgroundColor: colors.border,
            marginVertical: 6
        }
    });
}