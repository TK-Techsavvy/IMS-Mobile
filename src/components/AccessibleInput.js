import React, {
    useState
} from "react";

import {
    View,
    Text,
    TextInput,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import useDesignSystem from
    "../hooks/useDesignSystem";

import AccessibleIconButton from
    "./AccessibleIconButton";

import {
    buildAccessibilityLabel
} from "../utils/accessibilityUtils";

export default function AccessibleInput({
    label,

    value,

    onChangeText,

    placeholder,

    helperText,

    error,

    icon,

    required = false,

    disabled = false,

    secureTextEntry = false,

    multiline = false,

    keyboardType = "default",

    autoCapitalize = "none",

    autoCorrect = false,

    accessibilityHint,

    onFocus,

    onBlur,

    style,

    inputStyle,

    testID,

    ...inputProps
}) {
    const {
        colors,
        t,
        isDark
    } = useDesignSystem();

    const [focused, setFocused] =
        useState(false);

    const [passwordVisible, setPasswordVisible] =
        useState(false);

    const hasError = Boolean(error);

    const borderColor = hasError
        ? colors.red
        : focused
            ? colors.blue
            : colors.border;

    const errorColor = isDark
        ? colors.red
        : "#B91C1C";

    const accessibilityLabel =
        buildAccessibilityLabel(
            label,
            required ? t("requiredField") : null,
            hasError ? error : null
        );

    return (
        <View style={[styles.container, style]}>
            {!!label && (
                <Text
                    style={[
                        styles.label,
                        {
                            color: colors.text
                        }
                    ]}
                >
                    {label}

                    {required && (
                        <Text
                            style={{
                                color: errorColor
                            }}
                        >
                            {" *"}
                        </Text>
                    )}
                </Text>
            )}

            <View
                style={[
                    styles.inputContainer,
                    {
                        backgroundColor:
                            disabled
                                ? colors.surfaceSecondary
                                : colors.input,

                        borderColor,

                        borderWidth:
                            focused || hasError
                                ? 2
                                : 1,

                        alignItems:
                            multiline
                                ? "flex-start"
                                : "center"
                    }
                ]}
            >
                {!!icon && (
                    <Ionicons
                        name={icon}

                        size={21}

                        color={
                            focused
                                ? colors.blue
                                : colors.muted
                        }

                        accessible={false}

                        style={styles.leadingIcon}
                    />
                )}

                <TextInput
                    {...inputProps}

                    testID={testID}

                    value={value}

                    onChangeText={onChangeText}

                    placeholder={placeholder}

                    placeholderTextColor={
                        colors.placeholder
                    }

                    editable={!disabled}

                    keyboardType={keyboardType}

                    autoCapitalize={autoCapitalize}

                    autoCorrect={autoCorrect}

                    multiline={
                        multiline &&
                        !secureTextEntry
                    }

                    secureTextEntry={
                        secureTextEntry &&
                        !passwordVisible
                    }

                    accessibilityLabel={
                        accessibilityLabel
                    }

                    accessibilityHint={
                        accessibilityHint ||
                        helperText
                    }

                    accessibilityState={{
                        disabled
                    }}

                    onFocus={event => {
                        setFocused(true);
                        onFocus?.(event);
                    }}

                    onBlur={event => {
                        setFocused(false);
                        onBlur?.(event);
                    }}

                    style={[
                        styles.input,
                        {
                            color: colors.text,

                            minHeight:
                                multiline ? 110 : 50,

                            textAlignVertical:
                                multiline
                                    ? "top"
                                    : "center"
                        },
                        inputStyle
                    ]}
                />

                {secureTextEntry && (
                    <AccessibleIconButton
                        icon={
                            passwordVisible
                                ? "eye-off-outline"
                                : "eye-outline"
                        }

                        label={
                            passwordVisible
                                ? t("hidePassword")
                                : t("showPassword")
                        }

                        disabled={disabled}

                        backgroundColor="transparent"

                        color={colors.muted}

                        onPress={() =>
                            setPasswordVisible(
                                previous => !previous
                            )
                        }
                    />
                )}
            </View>

            {hasError ? (
                <View style={styles.messageRow}>
                    <Ionicons
                        name="alert-circle-outline"
                        size={17}
                        color={errorColor}
                        accessible={false}
                    />

                    <Text
                        accessibilityLiveRegion="polite"

                        style={[
                            styles.message,
                            {
                                color: errorColor
                            }
                        ]}
                    >
                        {error}
                    </Text>
                </View>
            ) : !!helperText && (
                <Text
                    style={[
                        styles.message,
                        {
                            color: colors.muted
                        }
                    ]}
                >
                    {helperText}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 7
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        lineHeight: 21
    },

    inputContainer: {
        flexDirection: "row",
        borderRadius: 12,
        paddingHorizontal: 12,
        minHeight: 52
    },

    leadingIcon: {
        marginRight: 10,
        marginTop: 1
    },

    input: {
        flex: 1,
        minWidth: 0,
        fontSize: 15,
        paddingVertical: 12
    },

    messageRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 5
    },

    message: {
        fontSize: 12,
        lineHeight: 19,
        flexShrink: 1
    }
});