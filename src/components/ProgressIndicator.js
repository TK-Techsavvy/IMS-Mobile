import React from "react";

import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet
} from "react-native";

import useDesignSystem from
    "../hooks/useDesignSystem";

export default function ProgressIndicator({
    value = null,

    maximum = 100,

    label,

    description,

    showPercentage = true,

    color,

    height = 9,

    style,

    testID
}) {
    const {
        colors,
        formatNumber,
        t
    } = useDesignSystem();

    const determinate =
        value !== null &&
        value !== undefined &&
        Number.isFinite(Number(value)) &&
        Number.isFinite(Number(maximum)) &&
        Number(maximum) > 0;

    const percentage = determinate
        ? Math.min(
            100,
            Math.max(
                0,
                Number(value) /
                Number(maximum) * 100
            )
        )
        : null;

    const progressColor =
        color || colors.blue;

    return (
        <View
            testID={testID}

            accessible={true}

            accessibilityRole="progressbar"

            accessibilityLabel={
                label || t("loading")
            }

            accessibilityState={{
                busy:
                    !determinate ||
                    percentage < 100
            }}

            accessibilityValue={
                determinate
                    ? {
                        min: 0,
                        max: 100,
                        now: Math.round(percentage)
                    }
                    : {
                        text: t("processing")
                    }
            }

            style={[
                styles.container,
                style
            ]}
        >
            <View style={styles.header}>
                <Text
                    style={[
                        styles.label,
                        {
                            color: colors.text
                        }
                    ]}
                >
                    {label || t("loading")}
                </Text>

                {determinate && showPercentage ? (
                    <Text
                        style={[
                            styles.percentage,
                            {
                                color: progressColor
                            }
                        ]}
                    >
                        {formatNumber(
                            Math.round(percentage)
                        )}%
                    </Text>
                ) : !determinate && (
                    <ActivityIndicator
                        size="small"
                        color={progressColor}
                    />
                )}
            </View>

            {determinate && (
                <View
                    style={[
                        styles.track,
                        {
                            backgroundColor:
                                colors.grayLight,

                            height: Math.max(
                                4,
                                Number(height) || 9
                            )
                        }
                    ]}
                >
                    <View
                        style={[
                            styles.progress,
                            {
                                backgroundColor:
                                    progressColor,

                                width: `${percentage}%`
                            }
                        ]}
                    />
                </View>
            )}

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
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 9
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        flex: 1
    },

    percentage: {
        fontSize: 14,
        fontWeight: "700"
    },

    track: {
        borderRadius: 999,
        overflow: "hidden"
    },

    progress: {
        height: "100%",
        borderRadius: 999
    },

    description: {
        fontSize: 12,
        lineHeight: 19
    }
});