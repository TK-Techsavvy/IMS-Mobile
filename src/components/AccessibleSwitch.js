import React from "react";

import {
    View,
    Text,
    Switch,
    StyleSheet
} from "react-native";

import useDesignSystem from
    "../hooks/useDesignSystem";

export default function AccessibleSwitch({
    title,

    description,

    value = false,

    onValueChange,

    disabled = false,

    style,

    testID
}) {
    const {
        colors,
        responsive
    } = useDesignSystem();

    const unavailable =
        disabled ||
        typeof onValueChange !== "function";

    return (
        <View
            style={[
                styles.container,

                {
                    borderColor: colors.border,

                    flexDirection:
                        responsive.extraLargeText ||
                        responsive.fontScale >= 1.6
                            ? "column"
                            : "row",

                    opacity: disabled ? 0.6 : 1
                },

                style
            ]}
        >
            <View style={styles.content}>
                <Text
                    style={[
                        styles.title,
                        {
                            color: colors.text
                        }
                    ]}
                >
                    {title}
                </Text>

                {!!description && (
                    <Text
                        style={[
                            styles.description,
                            {
                                color: colors.muted
                            }
                        ]}
                    >
                        {description}
                    </Text>
                )}
            </View>

            <View style={styles.switchContainer}>
                <Switch
                    testID={testID}

                    value={value === true}

                    onValueChange={onValueChange}

                    disabled={unavailable}

                    accessibilityRole="switch"

                    accessibilityLabel={title}

                    accessibilityHint={description}

                    accessibilityState={{
                        checked: value === true,
                        disabled: unavailable
                    }}

                    trackColor={{
                        false: colors.disabled,
                        true: colors.blue
                    }}

                    thumbColor={colors.white}

                    ios_backgroundColor={
                        colors.disabled
                    }
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        minHeight: 64,
        paddingVertical: 12,
        borderBottomWidth: 1
    },

    content: {
        flex: 1,
        minWidth: 0,
        alignSelf: "stretch"
    },

    title: {
        fontSize: 15,
        fontWeight: "600",
        lineHeight: 23
    },

    description: {
        fontSize: 13,
        lineHeight: 20,
        marginTop: 4
    },

    switchContainer: {
        minWidth: 48,
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center"
    }
});