import React, {
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    Pressable,
    Alert
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    getStockStatus
} from "../theme/colors";

// ==========================================
// DESIGN SYSTEM PREVIEW
// ==========================================

export default function DesignSystemPreview() {
    const {
        colors,
        isDark,
        t
    } = usePreferences();

    const [expanded, setExpanded] =
        useState(false);

    const [selected, setSelected] =
        useState("all");

    const styles = createStyles(colors);

    const palette = [
        {
            name: "Primary",
            color: colors.primary
        },
        {
            name: "Blue",
            color: colors.blue
        },
        {
            name: "Background",
            color: colors.background
        },
        {
            name: "Surface",
            color: colors.surface
        },
        {
            name: "Success",
            color: colors.green
        },
        {
            name: "Warning",
            color: colors.orange
        },
        {
            name: "Danger",
            color: colors.red
        },
        {
            name: "Purple",
            color: colors.purple
        }
    ];

    const stockExamples = [
        {
            quantity: 25,
            status: getStockStatus(
                25,
                colors,
                t
            )
        },
        {
            quantity: 75,
            status: getStockStatus(
                75,
                colors,
                t
            )
        },
        {
            quantity: 150,
            status: getStockStatus(
                150,
                colors,
                t
            )
        }
    ];

    const filters = [
        {
            key: "all",
            label: "All"
        },
        {
            key: "normal",
            label: "Normal"
        },
        {
            key: "low",
            label: "Low"
        },
        {
            key: "critical",
            label: "Critical"
        }
    ];

    if (!__DEV__) {
        return null;
    }

    return (
        <View style={styles.container}>

            {/* SECTION HEADER */}

            <Pressable
                style={styles.header}

                accessibilityRole="button"

                accessibilityLabel={
                    "Design system preview"
                }

                accessibilityState={{
                    expanded
                }}

                onPress={() =>
                    setExpanded(previous => !previous)
                }
            >
                <View style={styles.headerIcon}>
                    <Ionicons
                        name="color-palette-outline"
                        size={24}
                        color={colors.blue}
                    />
                </View>

                <View style={styles.headerContent}>
                    <Text style={styles.title}>
                        Design System Preview
                    </Text>

                    <Text style={styles.subtitle}>
                        Phase 13.1 development testing
                    </Text>
                </View>

                <Ionicons
                    name={
                        expanded
                            ? "chevron-up"
                            : "chevron-down"
                    }

                    size={21}

                    color={colors.muted}
                />
            </Pressable>

            {expanded && (
                <View style={styles.content}>

                    {/* CURRENT THEME */}

                    <View style={styles.themeCard}>
                        <Ionicons
                            name={
                                isDark
                                    ? "moon-outline"
                                    : "sunny-outline"
                            }

                            size={23}

                            color={colors.blue}
                        />

                        <View style={styles.headerContent}>
                            <Text style={styles.sectionTitle}>
                                Current appearance
                            </Text>

                            <Text style={styles.subtitle}>
                                {
                                    isDark
                                        ? "Dark mode"
                                        : "Light mode"
                                }
                            </Text>
                        </View>
                    </View>

                    {/* COLOUR PALETTE */}

                    <Text style={styles.sectionTitle}>
                        Colour palette
                    </Text>

                    <View style={styles.paletteGrid}>
                        {palette.map(item => (
                            <View
                                key={item.name}

                                style={styles.paletteItem}
                            >
                                <View
                                    style={[
                                        styles.swatch,
                                        {
                                            backgroundColor:
                                                item.color
                                        }
                                    ]}
                                />

                                <Text style={styles.colorName}>
                                    {item.name}
                                </Text>

                                <Text style={styles.colorCode}>
                                    {item.color}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* TYPOGRAPHY */}

                    <Text style={styles.sectionTitle}>
                        Typography
                    </Text>

                    <View style={styles.previewCard}>
                        <Text style={styles.headingLarge}>
                            Inventory Management
                        </Text>

                        <Text style={styles.headingMedium}>
                            Section heading
                        </Text>

                        <Text style={styles.bodyText}>
                            Standard application body text.
                        </Text>

                        <Text style={styles.caption}>
                            Supporting information and captions.
                        </Text>
                    </View>

                    {/* STOCK STATUS */}

                    <Text style={styles.sectionTitle}>
                        Stock status indicators
                    </Text>

                    <View style={styles.previewCard}>
                        {stockExamples.map(item => (
                            <View
                                key={item.quantity}

                                style={styles.stockRow}
                            >
                                <Text style={styles.bodyText}>
                                    {item.quantity} units
                                </Text>

                                <View
                                    style={[
                                        styles.badge,
                                        {
                                            backgroundColor:
                                                item.status.background
                                        }
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.statusDot,
                                            {
                                                backgroundColor:
                                                    item.status.color
                                            }
                                        ]}
                                    />

                                    <Text
                                        style={[
                                            styles.badgeText,
                                            {
                                                color:
                                                    item.status.color
                                            }
                                        ]}
                                    >
                                        {item.status.label}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* FILTER CHIPS */}

                    <Text style={styles.sectionTitle}>
                        Filter controls
                    </Text>

                    <View style={styles.filterRow}>
                        {filters.map(filter => {
                            const active =
                                selected === filter.key;

                            return (
                                <Pressable
                                    key={filter.key}

                                    accessibilityRole="button"

                                    accessibilityState={{
                                        selected: active
                                    }}

                                    onPress={() =>
                                        setSelected(filter.key)
                                    }

                                    style={[
                                        styles.filter,

                                        active && {
                                            backgroundColor:
                                                colors.blueLight,

                                            borderColor:
                                                colors.blue
                                        }
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.filterText,

                                            active && {
                                                color: colors.blue,
                                                fontWeight: "700"
                                            }
                                        ]}
                                    >
                                        {filter.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* BUTTON STATES */}

                    <Text style={styles.sectionTitle}>
                        Button states
                    </Text>

                    <Pressable
                        accessibilityRole="button"

                        style={({ pressed }) => [
                            styles.button,

                            {
                                backgroundColor:
                                    isDark
                                        ? colors.button
                                        : "#0869B4",

                                opacity:
                                    pressed ? 0.8 : 1
                            }
                        ]}

                        onPress={() =>
                            Alert.alert(
                                "Design System",
                                "Primary button is working."
                            )
                        }
                    >
                        <Ionicons
                            name="checkmark-circle-outline"
                            size={21}
                            color={colors.buttonText}
                        />

                        <Text style={styles.buttonText}>
                            Primary button
                        </Text>
                    </Pressable>

                    <Pressable
                        accessibilityRole="button"

                        style={styles.outlineButton}

                        onPress={() =>
                            Alert.alert(
                                "Design System",
                                "Outline button is working."
                            )
                        }
                    >
                        <Text style={styles.outlineButtonText}>
                            Outline button
                        </Text>
                    </Pressable>

                    <Pressable
                        disabled

                        accessibilityRole="button"

                        accessibilityState={{
                            disabled: true
                        }}

                        style={styles.disabledButton}
                    >
                        <Text style={styles.disabledButtonText}>
                            Disabled button
                        </Text>
                    </Pressable>

                    {/* DEVELOPMENT NOTICE */}

                    <View style={styles.notice}>
                        <Ionicons
                            name="information-circle-outline"
                            size={22}
                            color={colors.blue}
                        />

                        <Text style={styles.noticeText}>
                            This preview is available only
                            during development. It does not
                            modify inventory records.
                        </Text>
                    </View>

                </View>
            )}

        </View>
    );
}

// ==========================================
// DYNAMIC STYLES
// ==========================================

function createStyles(colors) {
    return StyleSheet.create({
        container: {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 16,
            marginBottom: 18,
            overflow: "hidden"
        },

        header: {
            flexDirection: "row",
            alignItems: "center",
            padding: 16,
            minHeight: 76,
            gap: 12
        },

        headerIcon: {
            width: 46,
            height: 46,
            borderRadius: 13,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        headerContent: {
            flex: 1,
            minWidth: 0
        },

        title: {
            color: colors.text,
            fontSize: 16,
            fontWeight: "700"
        },

        subtitle: {
            color: colors.muted,
            fontSize: 12,
            lineHeight: 19,
            marginTop: 4
        },

        content: {
            padding: 16,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            gap: 14
        },

        themeCard: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surfaceSecondary,
            borderRadius: 12,
            padding: 14,
            gap: 12
        },

        sectionTitle: {
            color: colors.text,
            fontSize: 15,
            fontWeight: "700",
            lineHeight: 22
        },

        paletteGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10
        },

        paletteItem: {
            flexGrow: 1,
            flexBasis: 85,
            minWidth: 85,
            padding: 9,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border
        },

        swatch: {
            height: 48,
            borderRadius: 7,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 8
        },

        colorName: {
            color: colors.text,
            fontSize: 12,
            fontWeight: "600"
        },

        colorCode: {
            color: colors.muted,
            fontSize: 10,
            marginTop: 4
        },

        previewCard: {
            backgroundColor: colors.surfaceSecondary,
            borderRadius: 12,
            padding: 15,
            gap: 12
        },

        headingLarge: {
            color: colors.text,
            fontSize: 24,
            fontWeight: "800"
        },

        headingMedium: {
            color: colors.text,
            fontSize: 18,
            fontWeight: "700"
        },

        bodyText: {
            color: colors.text,
            fontSize: 14,
            lineHeight: 22,
            flexShrink: 1
        },

        caption: {
            color: colors.muted,
            fontSize: 12,
            lineHeight: 19
        },

        stockRow: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 42,
            gap: 8
        },

        badge: {
            flexDirection: "row",
            alignItems: "center",
            borderRadius: 20,
            paddingHorizontal: 12,
            paddingVertical: 7,
            gap: 6
        },

        statusDot: {
            width: 8,
            height: 8,
            borderRadius: 4
        },

        badgeText: {
            fontSize: 12,
            fontWeight: "700"
        },

        filterRow: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8
        },

        filter: {
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 24,
            paddingHorizontal: 16,
            paddingVertical: 10,
            minHeight: 48,
            justifyContent: "center"
        },

        filterText: {
            color: colors.muted,
            fontSize: 13,
            fontWeight: "500"
        },

        button: {
            minHeight: 50,
            borderRadius: 12,
            padding: 13,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8
        },

        buttonText: {
            color: colors.buttonText,
            fontSize: 14,
            fontWeight: "700"
        },

        outlineButton: {
            minHeight: 50,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.blue,
            alignItems: "center",
            justifyContent: "center",
            padding: 13
        },

        outlineButtonText: {
            color: colors.blue,
            fontSize: 14,
            fontWeight: "700"
        },

        disabledButton: {
            minHeight: 50,
            borderRadius: 12,
            backgroundColor: colors.disabled,
            alignItems: "center",
            justifyContent: "center",
            padding: 13
        },

        disabledButtonText: {
            color: colors.disabledText,
            fontSize: 14,
            fontWeight: "600"
        },

        notice: {
            flexDirection: "row",
            alignItems: "flex-start",
            backgroundColor: colors.blueLight,
            padding: 13,
            borderRadius: 12,
            gap: 10
        },

        noticeText: {
            color: colors.text,
            fontSize: 12,
            lineHeight: 19,
            flex: 1
        }
    });
}