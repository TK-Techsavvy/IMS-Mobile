
import React from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    ScrollView
} from "react-native";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

// ==========================================
// SCREEN CONTAINER
// ==========================================

export function ThemedScreen({
    children,
    edges = ["top", "bottom"]
}) {
    const { colors } = usePreferences();

    return (
        <SafeAreaView
            edges={edges}
            style={{
                flex: 1,
                backgroundColor: colors.primary
            }}
        >
            <View style={{
                flex: 1,
                backgroundColor: colors.background
            }}>
                {children}
            </View>
        </SafeAreaView>
    );
}

// ==========================================
// SCREEN HEADER
// ==========================================

export function ThemedHeader({
    title,
    subtitle,
    navigation,
    onRefresh,
    refreshing = false,
    right
}) {
    const { colors, t } = usePreferences();

    return (
        <View style={[
            styles.header,
            {
                backgroundColor: colors.primary
            }
        ]}>
            {!!navigation && (
                <TouchableOpacity
                    style={styles.headerButton}
                    onPress={() =>
                        navigation.goBack()
                    }
                    accessibilityRole="button"
                    accessibilityLabel={t("back")}
                >
                    <Ionicons
                        name="arrow-back"
                        size={25}
                        color={colors.headerText}
                    />
                </TouchableOpacity>
            )}

            <View style={{ flex: 1 }}>
                <Text style={[
                    styles.headerTitle,
                    {
                        color: colors.headerText
                    }
                ]}>
                    {title}
                </Text>

                {!!subtitle && (
                    <Text style={[
                        styles.headerSubtitle,
                        {
                            color: colors.headerMuted
                        }
                    ]}>
                        {subtitle}
                    </Text>
                )}
            </View>

            {right}

            {!!onRefresh && (
                <TouchableOpacity
                    style={styles.headerButton}
                    onPress={onRefresh}
                    disabled={refreshing}
                    accessibilityLabel={t("refresh")}
                    accessibilityRole="button"
                >
                    {refreshing ? (
                        <ActivityIndicator
                            color={colors.headerText}
                        />
                    ) : (
                        <Ionicons
                            name="refresh-outline"
                            size={25}
                            color={colors.headerText}
                        />
                    )}
                </TouchableOpacity>
            )}
        </View>
    );
}

// ==========================================
// SCROLLABLE CONTENT
// ==========================================

export function ThemedScroll({
    children,
    contentContainerStyle,
    ...props
}) {
    const { colors } = usePreferences();

    return (
        <ScrollView
            {...props}
            style={{
                flex: 1,
                backgroundColor: colors.background
            }}
            contentContainerStyle={[
                styles.scrollContent,
                contentContainerStyle
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            {children}
        </ScrollView>
    );
}

// ==========================================
// CARD
// ==========================================

export function ThemedCard({
    children,
    style,
    onPress
}) {
    const { colors, isDark } = usePreferences();

    const cardStyle = [
        styles.card,
        {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            elevation: isDark ? 0 : 1
        },
        style
    ];

    if (onPress) {
        return (
            <TouchableOpacity
                style={cardStyle}
                activeOpacity={0.8}
                onPress={onPress}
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

// ==========================================
// SECTION TITLE
// ==========================================

export function SectionTitle({
    title,
    actionLabel,
    onAction
}) {
    const { colors, t } = usePreferences();

    return (
        <View style={styles.sectionHeader}>
            <Text style={[
                styles.sectionTitle,
                { color: colors.text }
            ]}>
                {title}
            </Text>

            {!!onAction && (
                <TouchableOpacity
                    onPress={onAction}
                    accessibilityRole="button"
                >
                    <Text style={{
                        color: colors.blue,
                        fontWeight: "700",
                        fontSize: 12
                    }}>
                        {actionLabel || t("viewAll")}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

// ==========================================
// ICON BOX
// ==========================================

export function ThemedIcon({
    name,
    type = "info",
    size = 24,
    boxSize = 44
}) {
    const { statusColors } = usePreferences();

    const palette = statusColors(type);

    return (
        <View style={{
            width: boxSize,
            height: boxSize,
            borderRadius: 12,
            backgroundColor: palette.background,
            alignItems: "center",
            justifyContent: "center"
        }}>
            <Ionicons
                name={name}
                size={size}
                color={palette.color}
            />
        </View>
    );
}

// ==========================================
// STATUS BADGE
// ==========================================

export function ThemedBadge({
    label,
    type = "info",
    icon,
    color,
    background
}) {
    const { statusColors } = usePreferences();

    const palette = statusColors(type);

    const foreground =
        color || palette.color;

    return (
        <View style={[
            styles.badge,
            {
                backgroundColor:
                    background || palette.background
            }
        ]}>
            {!!icon && (
                <Ionicons
                    name={icon}
                    size={13}
                    color={foreground}
                />
            )}

            <Text style={{
                color: foreground,
                fontSize: 11,
                fontWeight: "700"
            }}>
                {label}
            </Text>
        </View>
    );
}

// ==========================================
// STOCK STATUS BADGE
// ==========================================

export function StockStatusBadge({
    quantity
}) {
    const { stockStatus } = usePreferences();

    const status = stockStatus(quantity);

    return (
        <ThemedBadge
            label={status.label}
            color={status.color}
            background={status.background}
        />
    );
}

// ==========================================
// SEARCH FIELD
// ==========================================

export function ThemedSearch({
    value,
    onChangeText,
    placeholder
}) {
    const { colors, t } = usePreferences();

    return (
        <View style={[
            styles.searchContainer,
            {
                backgroundColor: colors.surface,
                borderColor: colors.border
            }
        ]}>
            <Ionicons
                name="search-outline"
                size={21}
                color={colors.muted}
            />

            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={
                    placeholder || t("search")
                }
                placeholderTextColor={
                    colors.placeholder
                }
                selectionColor={colors.blue}
                autoCorrect={false}
                style={[
                    styles.searchInput,
                    { color: colors.text }
                ]}
            />

            {!!value && (
                <TouchableOpacity
                    onPress={() =>
                        onChangeText("")
                    }
                    accessibilityLabel={t("clear")}
                    accessibilityRole="button"
                >
                    <Ionicons
                        name="close-circle"
                        size={21}
                        color={colors.muted}
                    />
                </TouchableOpacity>
            )}
        </View>
    );
}

// ==========================================
// FORM INPUT
// ==========================================

export function ThemedInput({
    label,
    icon,
    error,
    right,
    style,
    ...props
}) {
    const { colors } = usePreferences();

    return (
        <View style={styles.inputGroup}>
            {!!label && (
                <Text style={[
                    styles.inputLabel,
                    { color: colors.text }
                ]}>
                    {label}
                </Text>
            )}

            <View style={[
                styles.inputContainer,
                {
                    backgroundColor: colors.input,
                    borderColor: error
                        ? colors.red
                        : colors.border
                }
            ]}>
                {!!icon && (
                    <Ionicons
                        name={icon}
                        size={21}
                        color={colors.muted}
                    />
                )}

                <TextInput
                    {...props}
                    placeholderTextColor={
                        colors.placeholder
                    }
                    selectionColor={colors.blue}
                    style={[
                        styles.input,
                        { color: colors.text },
                        style
                    ]}
                />

                {right}
            </View>

            {!!error && (
                <Text style={{
                    color: colors.red,
                    fontSize: 12,
                    marginTop: 6
                }}>
                    {error}
                </Text>
            )}
        </View>
    );
}

// ==========================================
// BUTTON
// ==========================================

export function ThemedButton({
    title,
    icon,
    onPress,
    loading = false,
    disabled = false,
    variant = "primary",
    style
}) {
    const { colors, isDark } = usePreferences();

    const unavailable = loading || disabled;

    const background = unavailable
        ? colors.disabled
        : variant === "outline"
            ? colors.surface
            : variant === "danger"
                ? colors.red
                : colors.button;

    const foreground = unavailable
        ? colors.disabledText
        : variant === "outline"
            ? colors.blue
            : variant === "danger"
                ? isDark
                    ? colors.black
                    : colors.white
                : colors.buttonText;

    return (
        <TouchableOpacity
            style={[
                styles.button,
                {
                    backgroundColor: background,
                    borderColor:
                        variant === "outline"
                            ? colors.border
                            : background
                },
                style
            ]}
            onPress={onPress}
            disabled={unavailable}
            accessibilityRole="button"
            accessibilityState={{
                disabled: unavailable,
                busy: loading
            }}
        >
            {loading ? (
                <ActivityIndicator
                    color={foreground}
                />
            ) : (
                <>
                    {!!icon && (
                        <Ionicons
                            name={icon}
                            size={20}
                            color={foreground}
                        />
                    )}

                    <Text style={{
                        color: foreground,
                        fontSize: 14,
                        fontWeight: "700"
                    }}>
                        {title}
                    </Text>
                </>
            )}
        </TouchableOpacity>
    );
}

// ==========================================
// FILTER CHIP
// ==========================================

export function FilterChip({
    label,
    selected,
    onPress
}) {
    const { colors } = usePreferences();

    return (
        <TouchableOpacity
            style={[
                styles.filterChip,
                {
                    backgroundColor: selected
                        ? colors.blueLight
                        : colors.surface,

                    borderColor: selected
                        ? colors.blue
                        : colors.border
                }
            ]}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={{ selected }}
        >
            <Text style={{
                color: selected
                    ? colors.blue
                    : colors.text,
                fontSize: 12,
                fontWeight: selected
                    ? "700"
                    : "500"
            }}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

// ==========================================
// INFORMATION ROW
// ==========================================

export function InfoRow({
    label,
    value,
    icon,
    last = false
}) {
    const { colors, t } = usePreferences();

    const displayValue =
        value === null ||
        value === undefined ||
        value === ""
            ? t("notAvailable")
            : String(value);

    return (
        <View style={[
            styles.infoRow,
            {
                borderBottomColor: colors.border,
                borderBottomWidth: last
                    ? 0
                    : StyleSheet.hairlineWidth
            }
        ]}>
            {!!icon && (
                <Ionicons
                    name={icon}
                    size={20}
                    color={colors.blue}
                />
            )}

            <View style={{ flex: 1 }}>
                <Text style={{
                    color: colors.muted,
                    fontSize: 12
                }}>
                    {label}
                </Text>

                <Text style={{
                    color: colors.text,
                    fontSize: 14,
                    fontWeight: "600",
                    marginTop: 5
                }}>
                    {displayValue}
                </Text>
            </View>
        </View>
    );
}

// ==========================================
// INFORMATION BANNER
// ==========================================

export function ThemedBanner({
    message,
    type = "info"
}) {
    const { statusColors } = usePreferences();

    const palette = statusColors(type);

    const icon =
        type === "success"
            ? "checkmark-circle-outline"
            : type === "danger" ||
              type === "error"
                ? "alert-circle-outline"
                : type === "warning"
                    ? "warning-outline"
                    : "information-circle-outline";

    return (
        <View style={[
            styles.banner,
            {
                backgroundColor:
                    palette.background
            }
        ]}>
            <Ionicons
                name={icon}
                size={23}
                color={palette.color}
            />

            <Text style={{
                flex: 1,
                color: palette.color,
                fontSize: 12,
                lineHeight: 19
            }}>
                {message}
            </Text>
        </View>
    );
}

// ==========================================
// LOADING STATE
// ==========================================

export function LoadingState({
    message
}) {
    const { colors, t } = usePreferences();

    return (
        <View style={styles.centerState}>
            <ActivityIndicator
                size="large"
                color={colors.blue}
            />

            <Text style={{
                color: colors.muted,
                fontSize: 13,
                marginTop: 14
            }}>
                {message || t("loadingData")}
            </Text>
        </View>
    );
}

// ==========================================
// EMPTY STATE
// ==========================================

export function EmptyState({
    title,
    message,
    icon = "file-tray-outline",
    actionLabel,
    onAction
}) {
    const { colors, t } = usePreferences();

    return (
        <View style={styles.centerState}>
            <ThemedIcon
                name={icon}
                size={32}
                boxSize={66}
            />

            <Text style={{
                color: colors.text,
                fontSize: 17,
                fontWeight: "700",
                marginTop: 17,
                textAlign: "center"
            }}>
                {title || t("noResults")}
            </Text>

            {!!message && (
                <Text style={{
                    color: colors.muted,
                    fontSize: 13,
                    textAlign: "center",
                    marginTop: 9,
                    lineHeight: 20
                }}>
                    {message}
                </Text>
            )}

            {!!onAction && (
                <ThemedButton
                    title={
                        actionLabel || t("refresh")
                    }
                    onPress={onAction}
                    variant="outline"
                    style={{ marginTop: 18 }}
                />
            )}
        </View>
    );
}

// ==========================================
// ERROR STATE
// ==========================================

export function ErrorState({
    message,
    onRetry
}) {
    const { t } = usePreferences();

    return (
        <View style={{
            padding: 16
        }}>
            <ThemedBanner
                type="danger"
                message={message || t("error")}
            />

            {!!onRetry && (
                <ThemedButton
                    title={t("retry")}
                    icon="refresh-outline"
                    onPress={onRetry}
                    variant="outline"
                />
            )}
        </View>
    );
}

// ==========================================
// DIVIDER
// ==========================================

export function ThemedDivider() {
    const { colors } = usePreferences();

    return (
        <View style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: colors.divider,
            marginVertical: 12
        }}/>
    );
}

// ==========================================
// SHARED STYLES
// ==========================================

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 17
    },

    headerButton: {
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center"
    },

    headerTitle: {
        fontSize: 21,
        fontWeight: "800"
    },

    headerSubtitle: {
        fontSize: 12,
        marginTop: 5
    },

    scrollContent: {
        padding: 16,
        paddingBottom: 30
    },

    card: {
        borderRadius: 14,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12
    },

    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        marginBottom: 12,
        marginTop: 6
    },

    sectionTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: "700"
    },

    badge: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        borderRadius: 7,
        paddingHorizontal: 9,
        paddingVertical: 6
    },

    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 13,
        minHeight: 52,
        marginBottom: 15
    },

    searchInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 12
    },

    inputGroup: {
        marginBottom: 16
    },

    inputLabel: {
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 8
    },

    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderWidth: 1,
        borderRadius: 11,
        paddingHorizontal: 13,
        minHeight: 52
    },

    input: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 13
    },

    button: {
        minHeight: 50,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        paddingHorizontal: 16,
        paddingVertical: 13,
        borderRadius: 11,
        borderWidth: 1,
        marginBottom: 12
    },

    filterChip: {
        borderRadius: 20,
        borderWidth: 1,
        paddingHorizontal: 15,
        paddingVertical: 11,
        marginRight: 8
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 13
    },

    banner: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        borderRadius: 12,
        padding: 14,
        marginBottom: 14
    },

    centerState: {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 40
    }
});
