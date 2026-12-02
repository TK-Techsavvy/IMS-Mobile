import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

export default function StockHealthCard({
    normal = 0,
    low = 0,
    critical = 0
}) {
    const {
        colors,
        t,
        formatNumber
    } = usePreferences();

    const groups = [
        {
            key: "normal",
            count: Math.max(0, Number(normal) || 0),
            color: colors.green
        },
        {
            key: "low",
            count: Math.max(0, Number(low) || 0),
            color: colors.orange
        },
        {
            key: "critical",
            count: Math.max(0, Number(critical) || 0),
            color: colors.red
        }
    ];

    const total = groups.reduce(
        (sum, group) => sum + group.count,
        0
    );

    const percentage = total > 0
        ? groups[0].count / total * 100
        : null;

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                }
            ]}
        >
            <View style={styles.header}>
                <Text
                    accessibilityRole="header"
                    style={[
                        styles.title,
                        { color: colors.text }
                    ]}
                >
                    {t("stockHealth")}
                </Text>

                <Text
                    style={[
                        styles.percentage,
                        { color: colors.text }
                    ]}
                >
                    {percentage === null
                        ? "—"
                        : `${formatNumber(
                            Math.round(percentage)
                        )}%`}
                </Text>
            </View>

            <View
                accessible
                accessibilityLabel={
                    groups.map(group =>
                        `${t(group.key)}: ${group.count}`
                    ).join(", ")
                }
                style={[
                    styles.track,
                    {
                        backgroundColor: colors.grayLight
                    }
                ]}
            >
                {total > 0 && groups.map(group =>
                    group.count > 0 ? (
                        <View
                            key={group.key}
                            style={{
                                flex: group.count,
                                backgroundColor: group.color
                            }}
                        />
                    ) : null
                )}
            </View>

            {groups.map(group => (
                <View
                    key={group.key}
                    style={styles.legendRow}
                >
                    <View
                        style={[
                            styles.dot,
                            {
                                backgroundColor: group.color
                            }
                        ]}
                    />

                    <Text
                        style={[
                            styles.label,
                            { color: colors.muted }
                        ]}
                    >
                        {t(group.key)}
                    </Text>

                    <Text
                        style={[
                            styles.count,
                            { color: colors.text }
                        ]}
                    >
                        {formatNumber(group.count)}
                    </Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 17,
        gap: 14
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12
    },

    title: {
        fontSize: 16,
        fontWeight: "700",
        flexShrink: 1
    },

    percentage: {
        fontSize: 22,
        fontWeight: "800"
    },

    track: {
        height: 12,
        flexDirection: "row",
        borderRadius: 10,
        overflow: "hidden"
    },

    legendRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9
    },

    dot: {
        width: 10,
        height: 10,
        borderRadius: 5
    },

    label: {
        flex: 1,
        fontSize: 13
    },

    count: {
        fontSize: 14,
        fontWeight: "700"
    }
});