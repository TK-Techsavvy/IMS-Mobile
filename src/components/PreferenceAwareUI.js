import React from "react";

import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ActivityIndicator
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import {
    usePreferences
} from "../context/PreferencesContext";

export function Screen({
    children,
    title,
    subtitle,
    navigation,
    onRefresh
}) {
    const { colors } = usePreferences();

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: colors.background
            }}
            edges={["top", "bottom"]}
        >
            <View style={{
                backgroundColor: colors.primary,
                padding: 18,
                flexDirection: "row",
                alignItems: "center",
                gap: 14
            }}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    accessibilityRole="button"
                    accessibilityLabel="Back"
                >
                    <Ionicons
                        name="arrow-back"
                        size={25}
                        color="#FFFFFF"
                    />
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                    <Text style={{
                        color: "#FFFFFF",
                        fontSize: 21,
                        fontWeight: "800"
                    }}>
                        {title}
                    </Text>

                    {!!subtitle && (
                        <Text style={{
                            color: "#CBD5E1",
                            fontSize: 12,
                            marginTop: 4
                        }}>
                            {subtitle}
                        </Text>
                    )}
                </View>

                {!!onRefresh && (
                    <TouchableOpacity
                        onPress={onRefresh}
                        accessibilityRole="button"
                        accessibilityLabel="Refresh"
                    >
                        <Ionicons
                            name="refresh-outline"
                            size={24}
                            color="#FFFFFF"
                        />
                    </TouchableOpacity>
                )}
            </View>

            {children}
        </SafeAreaView>
    );
}

export function Card({
    children,
    onPress,
    style
}) {
    const { colors } = usePreferences();

    const cardStyle = [{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 14,
        padding: 15,
        marginBottom: 12
    }, style];

    if (onPress) {
        return (
            <TouchableOpacity
                style={cardStyle}
                onPress={onPress}
                activeOpacity={0.8}
                accessibilityRole="button"
            >
                {children}
            </TouchableOpacity>
        );
    }

    return (
        <View style={cardStyle}>
            {children}
        </View>
    );
}

export function AppText({
    children,
    muted = false,
    bold = false,
    size = 14,
    style
}) {
    const { colors } = usePreferences();

    return (
        <Text style={[{
            color: muted
                ? colors.muted
                : colors.text,
            fontSize: size,
            fontWeight: bold ? "700" : "400",
            lineHeight: size + 5
        }, style]}>
            {children}
        </Text>
    );
}

export function Action({
    title,
    icon,
    onPress,
    disabled,
    outline = false
}) {
    const { colors } = usePreferences();

    return (
        <TouchableOpacity
            disabled={disabled}
            onPress={onPress}
            accessibilityRole="button"
            style={{
                backgroundColor: outline
                    ? colors.surface
                    : colors.primary,
                borderWidth: 1,
                borderColor: outline
                    ? colors.blue
                    : colors.primary,
                borderRadius: 10,
                padding: 13,
                marginVertical: 5,
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
                opacity: disabled ? 0.5 : 1
            }}
        >
            {!!icon && (
                <Ionicons
                    name={icon}
                    size={19}
                    color={
                        outline
                            ? colors.blue
                            : "#FFFFFF"
                    }
                />
            )}

            <Text style={{
                color: outline
                    ? colors.blue
                    : "#FFFFFF",
                fontWeight: "700",
                textAlign: "center"
            }}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}

export function SearchField({
    value,
    onChangeText,
    placeholder
}) {
    const { colors } = usePreferences();

    return (
        <View style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 11,
            paddingHorizontal: 13,
            marginBottom: 12
        }}>
            <Ionicons
                name="search-outline"
                size={20}
                color={colors.muted}
            />

            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={colors.muted}
                style={{
                    flex: 1,
                    padding: 12,
                    color: colors.text
                }}
            />
        </View>
    );
}

export function Chip({
    label,
    selected,
    onPress
}) {
    const { colors } = usePreferences();

    return (
        <TouchableOpacity
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={{
                backgroundColor: selected
                    ? colors.primary
                    : colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 20,
                paddingHorizontal: 15,
                paddingVertical: 9,
                marginRight: 8
            }}
        >
            <Text style={{
                color: selected
                    ? "#FFFFFF"
                    : colors.text,
                fontSize: 12,
                fontWeight: "600"
            }}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

export function Notice({
    message,
    danger = false
}) {
    const { colors } = usePreferences();

    return (
        <View style={{
            backgroundColor: danger
                ? colors.redLight
                : colors.blueLight,
            borderRadius: 10,
            padding: 13,
            marginBottom: 12,
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 9
        }}>
            <Ionicons
                name={
                    danger
                        ? "alert-circle-outline"
                        : "information-circle-outline"
                }
                size={21}
                color={
                    danger
                        ? colors.red
                        : colors.blue
                }
            />

            <Text style={{
                flex: 1,
                color: danger
                    ? colors.red
                    : colors.text,
                fontSize: 12,
                lineHeight: 18
            }}>
                {message}
            </Text>
        </View>
    );
}

export function Loading() {
    const { colors, t } = usePreferences();

    return (
        <View style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 30,
            gap: 12
        }}>
            <ActivityIndicator
                size="large"
                color={colors.blue}
            />

            <AppText muted>
                {t("loading")}
            </AppText>
        </View>
    );
}