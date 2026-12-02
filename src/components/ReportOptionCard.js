import React from "react";

import {
    View,
    Text,
    Pressable,
    StyleSheet
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

export default function ReportOptionCard({
    title,
    description,
    icon = "bar-chart-outline",
    selected = false,
    disabled = false,
    onPress
}) {
    const {
        colors
    } = usePreferences();

    const unavailable =
        disabled ||
        typeof onPress !== "function";

    return (
        <Pressable
            onPress={onPress}

            disabled={unavailable}

            accessibilityRole="button"

            accessibilityLabel={[
                title,
                description
            ].filter(Boolean).join(", ")}

            accessibilityState={{
                selected,
                disabled: unavailable
            }}

            style={({ pressed }) => [
                styles.card,
                {
                    backgroundColor:
                        selected
                            ? colors.blueLight
                            : colors.surface,

                    borderColor:
                        selected
                            ? colors.blue
                            : colors.border,

                    opacity:
                        unavailable
                            ? 0.6
                            : pressed
                                ? 0.8
                                : 1
                }
            ]}
        >
            <View
                style={[
                    styles.icon,
                    {
                        backgroundColor:
                            selected
                                ? colors.surface
                                : colors.blueLight
                    }
                ]}
            >
                <Ionicons
                    name={icon}
                    size={25}
                    color={colors.blue}
                    accessible={false}
                />
            </View>

            <View style={styles.content}>
                <Text
                    style={[
                        styles.title,
                        { color: colors.text }
                    ]}
                >
                    {title}
                </Text>

                {!!description && (
                    <Text
                        style={[
                            styles.description,
                            { color: colors.muted }
                        ]}
                    >
                        {description}
                    </Text>
                )}
            </View>

            <Ionicons
                name={
                    selected
                        ? "checkmark-circle"
                        : "chevron-forward-outline"
                }

                size={22}

                color={
                    selected
                        ? colors.blue
                        : colors.muted
                }

                accessible={false}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 80,
        padding: 15,
        borderRadius: 15,
        borderWidth: 1,
        marginBottom: 10,
        gap: 12
    },

    icon: {
        width: 48,
        height: 48,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center"
    },

    content: {
        flex: 1,
        minWidth: 0,
        gap: 5
    },

    title: {
        fontSize: 15,
        fontWeight: "700",
        lineHeight: 22
    },

    description: {
        fontSize: 12,
        lineHeight: 19
    }
});