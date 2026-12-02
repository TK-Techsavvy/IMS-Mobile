import React from "react";

import {
    View,
    Text,
    Pressable,
    StyleSheet
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import AccessibleInput from "./AccessibleInput";

const FILTERS = [
    "all",
    "normal",
    "low",
    "critical"
];

export default function InventoryFilterBar({
    search = "",
    onSearchChange,
    status = "all",
    onStatusChange,
    categories = [],
    category = null,
    onCategoryChange
}) {
    const { colors, t } = usePreferences();

    function renderChip(
        key,
        label,
        selected,
        onPress
    ) {
        return (
            <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={onPress}
                style={[
                    styles.chip,
                    {
                        backgroundColor: selected
                            ? colors.button
                            : colors.surface,

                        borderColor: selected
                            ? colors.button
                            : colors.border
                    }
                ]}
            >
                <Text
                    style={[
                        styles.chipText,
                        {
                            color: selected
                                ? colors.buttonText
                                : colors.text
                        }
                    ]}
                >
                    {label}
                </Text>
            </Pressable>
        );
    }

    return (
        <View style={styles.container}>
            <AccessibleInput
                label={t("search")}
                value={search}
                onChangeText={onSearchChange}
                placeholder={t("searchMedicines")}
                icon="search-outline"
                returnKeyType="search"
            />

            <Text
                accessibilityRole="header"
                style={[
                    styles.heading,
                    { color: colors.text }
                ]}
            >
                {t("stockStatus")}
            </Text>

            <View style={styles.filters}>
                {FILTERS.map(key =>
                    renderChip(
                        key,
                        t(key),
                        status === key,
                        () => onStatusChange?.(key)
                    )
                )}
            </View>

            {categories.length > 0 &&
                typeof onCategoryChange === "function" && (
                    <>
                        <Text
                            accessibilityRole="header"
                            style={[
                                styles.heading,
                                { color: colors.text }
                            ]}
                        >
                            {t("category")}
                        </Text>

                        <View style={styles.filters}>
                            {renderChip(
                                "all-categories",
                                t("all"),
                                category === null,
                                () => onCategoryChange(null)
                            )}

                            {categories.map(item => {
                                const name =
                                    typeof item === "string"
                                        ? item
                                        : item.category_name;

                                if (!name) {
                                    return null;
                                }

                                return renderChip(
                                    name,
                                    name,
                                    category === name,
                                    () => onCategoryChange(name)
                                );
                            })}
                        </View>
                    </>
                )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12
    },

    heading: {
        fontSize: 13,
        fontWeight: "700"
    },

    filters: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8
    },

    chip: {
        minHeight: 48,
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 24,
        borderWidth: 1,
        justifyContent: "center"
    },

    chipText: {
        fontSize: 13,
        fontWeight: "600"
    }
});