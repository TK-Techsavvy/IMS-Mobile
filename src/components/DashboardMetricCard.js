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

import {
    getStatusColors
} from "../theme/colors";

export default function DashboardMetricCard({
    title,
    value,
    icon = "medical-outline",
    type = "info",
    description,
    onPress
}) {
    const {
        colors,
        formatNumber
    } = usePreferences();

    const palette = getStatusColors(type, colors);

    const displayValue =
        value === null || value === undefined
            ? "—"
            : formatNumber(value);

    const content = (
        <>
            <View
                style={[
                    styles.iconContainer,
                    {
                        backgroundColor:
                            palette.background
                    }
                ]}
            >
                <Ionicons
                    name={icon}
                    size={23}
                    color={palette.color}
                    accessible={false}
                />
            </View>

            <Text
                style={[
                    styles.value,
                    { color: colors.text }
                ]}
            >
                {displayValue}
            </Text>

            <Text
                style={[
                    styles.title,
                    { color: colors.muted }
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
        </>
    );

    const cardStyle = [
        styles.card,
        {
            backgroundColor: colors.surface,
            borderColor: colors.border
        }
    ];

    if (typeof onPress !== "function") {
        return (
            <View style={cardStyle}>
                {content}
            </View>
        );
    }

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={
                `${title}, ${displayValue}`
            }
            onPress={onPress}
            style={({ pressed }) => [
                ...cardStyle,
                { opacity: pressed ? 0.8 : 1 }
            ]}
        >
            {content}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minHeight: 145,
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
        gap: 9
    },

    iconContainer: {
        width: 43,
        height: 43,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center"
    },

    value: {
        fontSize: 28,
        fontWeight: "800"
    },

    title: {
        fontSize: 13,
        fontWeight: "600",
        lineHeight: 20
    },

    description: {
        fontSize: 11,
        lineHeight: 17
    }
});