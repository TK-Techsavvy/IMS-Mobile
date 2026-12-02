import React, {
    useState,
    useMemo,
    useRef,
    useCallback
} from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    RefreshControl,
    Modal,
    Alert,
    useWindowDimensions
} from "react-native";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useNotifications
} from "../context/NotificationContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    getAccountName,
    getAccountInitials
} from "../services/accountService";

import useDashboardData from
    "../hooks/useDashboardData";

import InventorySummary from
    "../components/InventorySummary";

import StockHealthCard from
    "../components/StockHealthCard";

import DashboardMetricCard from
    "../components/DashboardMetricCard";

import ResponsiveGrid from
    "../components/ResponsiveGrid";

import AccessibleIconButton from
    "../components/AccessibleIconButton";

import InlineFeedback from
    "../components/InlineFeedback";

import FeedbackState from
    "../components/FeedbackState";

import {
    DashboardSkeleton
} from "../components/SkeletonLayouts";

// ==========================================
// QUICK ACTIONS
// ==========================================

const QUICK_ACTIONS = [
    [
        "scanBarcode",
        "BarcodeScanner",
        "scan-outline"
    ],
    [
        "medicines",
        "Medicines",
        "medical-outline"
    ],
    [
        "suppliers",
        "Suppliers",
        "business-outline"
    ],
    [
        "orders",
        "Orders",
        "clipboard-outline"
    ],
    [
        "transactions",
        "Transactions",
        "swap-horizontal-outline"
    ],
    [
        "reports",
        "Reports",
        "bar-chart-outline"
    ],
    [
        "notifications",
        "Notifications",
        "notifications-outline"
    ],
    [
        "settings",
        "Settings",
        "settings-outline"
    ]
];

// ==========================================
// SIDE MENU
// ==========================================

const MENU_ITEMS = [
    [
        "home",
        "Dashboard",
        "home-outline"
    ],
    [
        "medicines",
        "Medicines",
        "medical-outline"
    ],
    [
        "scanBarcode",
        "BarcodeScanner",
        "scan-outline"
    ],
    [
        "suppliers",
        "Suppliers",
        "business-outline"
    ],
    [
        "orders",
        "Orders",
        "clipboard-outline"
    ],
    [
        "transactions",
        "Transactions",
        "swap-horizontal-outline"
    ],
    [
        "reports",
        "Reports",
        "bar-chart-outline"
    ],
    [
        "notifications",
        "Notifications",
        "notifications-outline"
    ],
    [
        "offlineInventory",
        "OfflineInventory",
        "cloud-download-outline"
    ],
    [
        "connectionDetails",
        "ConnectionDetails",
        "wifi-outline"
    ],
    [
        "profile",
        "Profile",
        "person-outline"
    ],
    [
        "settings",
        "Settings",
        "settings-outline"
    ],
    [
        "about",
        "About",
        "information-circle-outline"
    ]
];

// ==========================================
// BOTTOM NAVIGATION
// ==========================================

const BOTTOM_ITEMS = [
    [
        "home",
        "Dashboard",
        "home-outline"
    ],
    [
        "stock",
        "Medicines",
        "medical-outline"
    ],
    [
        "orders",
        "Orders",
        "clipboard-outline"
    ],
    [
        "activity",
        "Transactions",
        "swap-horizontal-outline"
    ],
    [
        "more",
        "More",
        "menu-outline"
    ]
];

// ==========================================
// INVENTORY FILTERS
// ==========================================

const INVENTORY_FILTERS = [
    "all",
    "normal",
    "low",
    "critical",
    "expired",
    "expiringSoon",
    "requiresAttention"
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getCount(value) {
    if (Array.isArray(value)) {
        return value.length;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? Math.max(0, number)
        : 0;
}

function getQuantity(medicine) {
    const quantity = Number(
        medicine?.current_quantity ??
        medicine?.current_stock ??
        medicine?.stock_quantity ??
        medicine?.stock_level ??
        medicine?.quantity ??
        0
    );

    return Number.isFinite(quantity)
        ? Math.max(0, quantity)
        : 0;
}

// ==========================================
// SECTION COMPONENT
// ==========================================

function Section({
    title,
    action,
    onAction,
    children,
    styles
}) {
    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text
                    accessibilityRole="header"
                    style={styles.sectionTitle}
                >
                    {title}
                </Text>

                {!!action &&
                    typeof onAction === "function" && (
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={action}
                            onPress={onAction}
                            style={styles.sectionAction}
                        >
                            <Text style={styles.actionText}>
                                {action}
                            </Text>
                        </Pressable>
                    )}
            </View>

            {children}
        </View>
    );
}

// ==========================================
// QUICK ACTION COMPONENT
// ==========================================

function QuickAction({
    title,
    icon,
    onPress,
    styles,
    colors
}) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={title}

            onPress={onPress}

            style={({ pressed }) => [
                styles.quickAction,
                {
                    opacity: pressed
                        ? 0.75
                        : 1
                }
            ]}
        >
            <View style={styles.quickIcon}>
                <Ionicons
                    name={icon}
                    size={25}
                    color={colors.blue}
                    accessible={false}
                />
            </View>

            <Text style={styles.quickLabel}>
                {title}
            </Text>
        </Pressable>
    );
}

// ==========================================
// MENU ROW COMPONENT
// ==========================================

function MenuRow({
    title,
    icon,
    selected = false,
    danger = false,
    onPress,
    styles,
    colors
}) {
    const foreground = danger
        ? colors.red
        : selected
            ? colors.blue
            : colors.text;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={title}

            accessibilityState={{
                selected
            }}

            onPress={onPress}

            style={({ pressed }) => [
                styles.menuRow,

                selected &&
                    styles.menuRowSelected,

                pressed && {
                    opacity: 0.75
                }
            ]}
        >
            <Ionicons
                name={icon}
                size={23}
                color={foreground}
                accessible={false}
            />

            <Text
                style={[
                    styles.menuRowText,
                    {
                        color: foreground
                    }
                ]}
            >
                {title}
            </Text>

            <Ionicons
                name="chevron-forward-outline"
                size={18}
                color={colors.muted}
                accessible={false}
            />
        </Pressable>
    );
}

// ==========================================
// DASHBOARD SCREEN
// ==========================================

export default function DashboardScreen({
    navigation,
    user,
    onLogout
}) {
    // ======================================
    // APPLICATION PREFERENCES
    // ======================================

    const {
        colors,
        t,
        formatNumber,
        formatDateTime,
        getCurrentHour
    } = usePreferences();

    // ======================================
    // NOTIFICATIONS
    // ======================================

    const {
        notifications = [],
        unreadCount = 0,
        loading: notificationLoading,
        error: notificationError,
        warnings = [],
        checkedAt,
        refreshNotifications
    } = useNotifications();

    // ======================================
    // NETWORK STATUS
    // ======================================

    const {
        isOffline,
        isServerUnavailable,
        refreshConnection
    } = useNetwork();

    // ======================================
    // DASHBOARD DATA
    // ======================================

    const {
        dashboardData: dashboard,
        loading,
        refreshing,
        error,
        stale,
        lastUpdated,
        refresh
    } = useDashboardData();

    // ======================================
    // RESPONSIVE LAYOUT
    // ======================================

    const {
        width,
        fontScale
    } = useWindowDimensions();

    // ======================================
    // LOCAL STATE
    // ======================================

    const [
        menuVisible,
        setMenuVisible
    ] = useState(false);

    const [
        manualRefreshing,
        setManualRefreshing
    ] = useState(false);

    const [
        loggingOut,
        setLoggingOut
    ] = useState(false);

    const refreshRunning = useRef(false);

    const logoutRunning = useRef(false);

    const styles = useMemo(
        () =>
            createStyles(
                colors,
                width,
                fontScale
            ),
        [
            colors,
            width,
            fontScale
        ]
    );

    // ======================================
    // NAVIGATION
    // ======================================

    const openScreen = useCallback(
        (screen, params) => {
            setMenuVisible(false);

            if (screen === "Dashboard") {
                return;
            }

            if (screen === "More") {
                setMenuVisible(true);
                return;
            }

            // Reset inventory filters when opening
            // the general Medicines page.

            if (screen === "Medicines") {
                navigation.navigate(
                    "Medicines",
                    {
                        status: "all",
                        search: "",
                        ...params
                    }
                );

                return;
            }

            navigation.navigate(
                screen,
                params
            );
        },
        [navigation]
    );

    // ======================================
    // FILTERED INVENTORY NAVIGATION
    // PHASE 13.5
    // ======================================

    const openInventory = useCallback(
        (filter = "all") => {
            const selectedFilter =
                INVENTORY_FILTERS.includes(filter)
                    ? filter
                    : "all";

            openScreen(
                "Medicines",
                {
                    status: selectedFilter,
                    search: ""
                }
            );
        },
        [openScreen]
    );

    // ======================================
    // MANUAL REFRESH
    // ======================================

    const handleRefresh = useCallback(
        async () => {
            if (refreshRunning.current) {
                return;
            }

            refreshRunning.current = true;

            setManualRefreshing(true);

            try {
                // Check the connection before
                // refreshing application data.

                await refreshConnection();

                // Refresh inventory and notifications
                // independently.

                await Promise.allSettled([
                    refresh(),
                    refreshNotifications()
                ]);
            } catch (err) {
                if (__DEV__) {
                    console.warn(
                        "Dashboard refresh failed:",
                        err?.message
                    );
                }
            } finally {
                refreshRunning.current = false;

                setManualRefreshing(false);
            }
        },
        [
            refreshConnection,
            refresh,
            refreshNotifications
        ]
    );

    // ======================================
    // SIGN OUT
    // ======================================

    const confirmLogout = useCallback(
        () => {
            if (logoutRunning.current) {
                return;
            }

            Alert.alert(
                t("signOut"),

                t("signOutConfirmation"),

                [
                    {
                        text: t("cancel"),
                        style: "cancel"
                    },
                    {
                        text: t("signOut"),
                        style: "destructive",

                        onPress: async () => {
                            if (
                                logoutRunning.current
                            ) {
                                return;
                            }

                            logoutRunning.current = true;

                            setLoggingOut(true);

                            try {
                                if (
                                    typeof onLogout !==
                                    "function"
                                ) {
                                    throw new Error(
                                        t("sessionCleanupFailed")
                                    );
                                }

                                await onLogout();

                                setMenuVisible(false);
                            } catch (err) {
                                Alert.alert(
                                    t("error"),

                                    err?.message ||
                                    t("sessionCleanupFailed")
                                );
                            } finally {
                                logoutRunning.current = false;

                                setLoggingOut(false);
                            }
                        }
                    }
                ]
            );
        },
        [onLogout, t]
    );

    // ======================================
    // ACCOUNT INFORMATION
    // ======================================

    const accountName =
        getAccountName(user);

    const initials =
        getAccountInitials(user);

    const firstName =
        user?.firstName ||
        user?.first_name ||
        String(accountName || "")
            .trim()
            .split(" ")[0];

    const role =
        user?.role ||
        t("notAvailable");

    const department =
        user?.department ||
        t("notAvailable");

    const hour = getCurrentHour();

    const greeting =
        hour < 12
            ? t("goodMorning")
            : hour < 18
                ? t("goodAfternoon")
                : t("goodEvening");

    // ======================================
    // MEDICINE RECORDS
    // ======================================

    const medicines = useMemo(
        () =>
            Array.isArray(
                dashboard?.medicines
            )
                ? dashboard.medicines
                : [],
        [dashboard]
    );

    // ======================================
    // INVENTORY STATISTICS
    // ======================================

    const inventoryStatistics = useMemo(
        () => {
            if (!dashboard) {
                return null;
            }

            const critical =
                dashboard.critical ??
                medicines.filter(
                    medicine =>
                        getQuantity(medicine) <= 50
                ).length;

            const low =
                dashboard.lowStock ??
                medicines.filter(
                    medicine => {
                        const quantity =
                            getQuantity(medicine);

                        return (
                            quantity > 50 &&
                            quantity <= 100
                        );
                    }
                ).length;

            const normal =
                dashboard.normal ??
                medicines.filter(
                    medicine =>
                        getQuantity(medicine) > 100
                ).length;

            return {
                total: getCount(
                    dashboard.totalMedicines ??
                    medicines.length
                ),

                totalStock: getCount(
                    dashboard.totalStock ??
                    medicines.reduce(
                        (sum, medicine) =>
                            sum +
                            getQuantity(medicine),
                        0
                    )
                ),

                critical: getCount(critical),

                low: getCount(low),

                normal: getCount(normal),

                expired: getCount(
                    dashboard.expired
                ),

                expiringSoon: getCount(
                    dashboard.expiringSoon
                )
            };
        },
        [
            dashboard,
            medicines
        ]
    );

    // ======================================
    // PROCUREMENT STATISTICS
    // ======================================

    const overdueOrders = useMemo(
        () =>
            notifications.filter(
                notification =>
                    notification.category ===
                        "orders" &&
                    String(
                        notification.id || ""
                    ).includes("overdue")
            ),
        [notifications]
    );

    const procurementAvailable =
        !!checkedAt &&
        !notificationLoading &&
        !notificationError &&
        warnings.length === 0 &&
        !isOffline &&
        !isServerUnavailable;

    // ======================================
    // LOADING AND ERROR STATES
    // ======================================

    const busy =
        refreshing ||
        manualRefreshing;

    const dashboardStale =
        !!dashboard &&
        (
            stale ||
            !!error ||
            isOffline ||
            isServerUnavailable
        );

    const restricted =
        !!error?.authenticationError ||
        error?.status === 401 ||
        error?.status === 403;

    const errorMessage =
        error?.message ||
        t("operationFailedDescription");

    const errorType =
        error?.status === 403
            ? "permission"
            : error?.authenticationError ||
              error?.status === 401
                ? "session"
                : isOffline
                    ? "offline"
                    : isServerUnavailable
                        ? "server"
                        : "error";

    // ======================================
    // HEADER
    // ======================================

    const renderHeader = () => (
        <View style={styles.header}>
            <AccessibleIconButton
                icon="menu-outline"

                label={t("menu")}

                color={colors.headerText}

                backgroundColor="transparent"

                onPress={() =>
                    setMenuVisible(true)
                }
            />

            <View style={styles.headerContent}>
                <Text style={styles.brand}>
                    IMS Mobile
                </Text>

                <Text style={styles.headerSubtitle}>
                    {t("dashboard")}
                </Text>
            </View>

            <AccessibleIconButton
                icon="notifications-outline"

                label={t("notifications")}

                badgeCount={unreadCount}

                color={colors.headerText}

                backgroundColor="transparent"

                onPress={() =>
                    openScreen("Notifications")
                }
            />

            <Pressable
                accessibilityRole="button"

                accessibilityLabel={t("profile")}

                onPress={() =>
                    openScreen("Profile")
                }

                style={({ pressed }) => [
                    styles.headerAvatar,
                    {
                        opacity: pressed
                            ? 0.75
                            : 1
                    }
                ]}
            >
                <Text style={styles.avatarText}>
                    {initials}
                </Text>
            </Pressable>
        </View>
    );

    // ======================================
    // WELCOME CARD
    // ======================================

    const renderWelcome = () => (
        <View style={styles.welcomeCard}>
            <View style={styles.welcomeTop}>
                <View style={styles.welcomeContent}>
                    <Text style={styles.greeting}>
                        {greeting}
                    </Text>

                    <Text style={styles.welcomeName}>
                        {firstName || accountName}
                    </Text>

                    <Text style={styles.welcomeSubtitle}>
                        {t("dashboard")}
                    </Text>
                </View>

                <Pressable
                    accessibilityRole="button"

                    accessibilityLabel={t("profile")}

                    onPress={() =>
                        openScreen("Profile")
                    }

                    style={({ pressed }) => [
                        styles.welcomeAvatar,
                        {
                            opacity: pressed
                                ? 0.75
                                : 1
                        }
                    ]}
                >
                    <Text style={styles.welcomeInitials}>
                        {initials}
                    </Text>
                </Pressable>
            </View>

            <View style={styles.accountDivider}/>

            <View style={styles.accountDetails}>
                <View style={styles.accountField}>
                    <Text style={styles.accountLabel}>
                        {t("role")}
                    </Text>

                    <Text style={styles.accountValue}>
                        {role}
                    </Text>
                </View>

                <View style={styles.accountField}>
                    <Text style={styles.accountLabel}>
                        {t("department")}
                    </Text>

                    <Text style={styles.accountValue}>
                        {department}
                    </Text>
                </View>
            </View>
        </View>
    );

    // ======================================
    // INVENTORY OVERVIEW
    // ======================================

    const renderInventory = () => (
        <Section
            title={t("inventoryOverview")}

            action={t("viewAll")}

            onAction={() =>
                openInventory("all")
            }

            styles={styles}
        >
            {restricted ? (
                <FeedbackState
                    type={errorType}

                    message={errorMessage}
                />
            ) : loading && !dashboard ? (
                <DashboardSkeleton/>
            ) : error && !dashboard ? (
                <FeedbackState
                    type={errorType}

                    message={errorMessage}

                    actionLabel={t("tryAgain")}

                    onAction={handleRefresh}

                    loading={busy}

                    secondaryActionLabel={
                        isOffline ||
                        isServerUnavailable
                            ? t("offlineInventory")
                            : undefined
                    }

                    onSecondaryAction={
                        isOffline ||
                        isServerUnavailable
                            ? () =>
                                openScreen(
                                    "OfflineInventory"
                                )
                            : undefined
                    }
                />
            ) : inventoryStatistics ? (
                <>
                    {dashboardStale && (
                        <View style={styles.feedbackContainer}>
                            <InlineFeedback
                                type="warning"

                                title={
                                    t("showingPreviousData")
                                }

                                message={
                                    error?.message ||
                                    t("staleDataDescription")
                                }
                            />
                        </View>
                    )}

                    {/* MAIN INVENTORY METRICS */}

                    <InventorySummary
                        total={
                            inventoryStatistics.total
                        }

                        normal={
                            inventoryStatistics.normal
                        }

                        low={
                            inventoryStatistics.low
                        }

                        critical={
                            inventoryStatistics.critical
                        }

                        onSelect={openInventory}
                    />

                    {/* ADDITIONAL INVENTORY METRICS */}

                    <View style={styles.additionalMetrics}>
                        <ResponsiveGrid
                            columns={2}

                            maxColumns={3}

                            gap={12}
                        >
                            {/* TOTAL STOCK */}

                            <DashboardMetricCard
                                title={t("totalStock")}

                                value={
                                    inventoryStatistics.totalStock
                                }

                                icon="cube-outline"

                                type="info"

                                onPress={() =>
                                    openInventory("all")
                                }
                            />

                            {/* EXPIRING SOON */}

                            <DashboardMetricCard
                                title={t("expiringSoon")}

                                value={
                                    inventoryStatistics.expiringSoon
                                }

                                icon="calendar-outline"

                                type="warning"

                                onPress={() =>
                                    openInventory(
                                        "expiringSoon"
                                    )
                                }
                            />

                            {/* EXPIRED MEDICINES */}

                            <DashboardMetricCard
                                title={t("expired")}

                                value={
                                    inventoryStatistics.expired
                                }

                                icon="alert-circle-outline"

                                type="danger"

                                onPress={() =>
                                    openInventory(
                                        "expired"
                                    )
                                }
                            />
                        </ResponsiveGrid>
                    </View>

                    {/* LAST SUCCESSFUL UPDATE */}

                    {!!lastUpdated && (
                        <Text style={styles.updatedText}>
                            {t("lastUpdated")}:{" "}
                            {formatDateTime(lastUpdated)}
                        </Text>
                    )}
                </>
            ) : (
                <FeedbackState
                    type="empty"

                    actionLabel={t("refreshData")}

                    onAction={handleRefresh}
                />
            )}
        </Section>
    );

    // ======================================
    // BARCODE SCANNER
    // ======================================

    const renderScanner = () => (
        <Pressable
            accessibilityRole="button"

            accessibilityLabel={t("scanBarcode")}

            accessibilityHint={
                t("scanInstructions")
            }

            onPress={() =>
                openScreen("BarcodeScanner")
            }

            style={({ pressed }) => [
                styles.scannerCard,
                {
                    opacity: pressed
                        ? 0.8
                        : 1
                }
            ]}
        >
            <View style={styles.scannerIcon}>
                <Ionicons
                    name="scan-outline"

                    size={32}

                    color={colors.headerText}

                    accessible={false}
                />
            </View>

            <View style={styles.scannerContent}>
                <Text style={styles.scannerTitle}>
                    {t("scanBarcode")}
                </Text>

                <Text style={styles.scannerDescription}>
                    {t("scanInstructions")}
                </Text>
            </View>

            <Ionicons
                name="chevron-forward-outline"

                size={24}

                color={colors.headerText}

                accessible={false}
            />
        </Pressable>
    );

    // ======================================
    // QUICK ACTIONS
    // ======================================

    const renderQuickActions = () => (
        <Section
            title={t("quickActions")}

            styles={styles}
        >
            <View style={styles.quickActionsCard}>
                <ResponsiveGrid
                    columns={
                        fontScale >= 1.3
                            ? 2
                            : width < 360
                                ? 2
                                : 4
                    }

                    maxColumns={4}

                    minimumItemWidth={72}

                    gap={10}
                >
                    {QUICK_ACTIONS.map(
                        ([key, screen, icon]) => (
                            <QuickAction
                                key={screen}

                                title={t(key)}

                                icon={icon}

                                onPress={() =>
                                    openScreen(screen)
                                }

                                styles={styles}

                                colors={colors}
                            />
                        )
                    )}
                </ResponsiveGrid>
            </View>
        </Section>
    );

    // ======================================
    // STOCK HEALTH
    // ======================================

    const renderStockHealth = () => {
        if (
            !inventoryStatistics ||
            restricted
        ) {
            return null;
        }

        return (
            <View style={styles.section}>
                <StockHealthCard
                    normal={
                        inventoryStatistics.normal
                    }

                    low={
                        inventoryStatistics.low
                    }

                    critical={
                        inventoryStatistics.critical
                    }
                />
            </View>
        );
    };

    // ======================================
    // PROCUREMENT OVERVIEW
    // ======================================

    const renderProcurement = () => (
        <Section
            title={t("orders")}

            action={t("viewAll")}

            onAction={() =>
                openScreen("Orders")
            }

            styles={styles}
        >
            <View style={styles.procurementCard}>
                <Pressable
                    accessibilityRole="button"

                    accessibilityLabel={
                        t("overdueOrders")
                    }

                    onPress={() =>
                        openScreen("Orders")
                    }

                    style={({ pressed }) => [
                        styles.procurementTop,
                        {
                            opacity: pressed
                                ? 0.75
                                : 1
                        }
                    ]}
                >
                    <View
                        style={[
                            styles.procurementIcon,

                            procurementAvailable &&
                            overdueOrders.length > 0 && {
                                backgroundColor:
                                    colors.orangeLight
                            }
                        ]}
                    >
                        <Ionicons
                            name="clipboard-outline"

                            size={27}

                            color={
                                procurementAvailable &&
                                overdueOrders.length > 0
                                    ? colors.orange
                                    : colors.blue
                            }

                            accessible={false}
                        />
                    </View>

                    <View style={styles.procurementContent}>
                        <Text style={styles.procurementLabel}>
                            {t("overdueOrders")}
                        </Text>

                        <Text style={styles.procurementValue}>
                            {procurementAvailable
                                ? formatNumber(
                                    overdueOrders.length
                                )
                                : "—"}
                        </Text>
                    </View>

                    <Ionicons
                        name="chevron-forward-outline"

                        size={20}

                        color={colors.muted}

                        accessible={false}
                    />
                </Pressable>

                {!procurementAvailable && (
                    <Text style={styles.updatedText}>
                        {notificationLoading
                            ? t("loading")
                            : t("notAvailable")}
                    </Text>
                )}

                <View style={styles.procurementDivider}/>

                <MenuRow
                    title={t("orders")}

                    icon="clipboard-outline"

                    onPress={() =>
                        openScreen("Orders")
                    }

                    styles={styles}

                    colors={colors}
                />

                <MenuRow
                    title={t("suppliers")}

                    icon="business-outline"

                    onPress={() =>
                        openScreen("Suppliers")
                    }

                    styles={styles}

                    colors={colors}
                />
            </View>
        </Section>
    );

    // ======================================
    // BOTTOM NAVIGATION
    // ======================================

    const renderBottomNavigation = () => (
        <View style={styles.bottomNavigation}>
            {BOTTOM_ITEMS.map(
                ([key, screen, icon]) => {
                    const selected =
                        screen === "Dashboard";

                    return (
                        <Pressable
                            key={screen}

                            accessibilityRole="tab"

                            accessibilityLabel={t(key)}

                            accessibilityState={{
                                selected
                            }}

                            onPress={() =>
                                openScreen(screen)
                            }

                            style={({ pressed }) => [
                                styles.bottomItem,

                                {
                                    opacity: pressed
                                        ? 0.7
                                        : 1
                                }
                            ]}
                        >
                            <View
                                style={[
                                    styles.bottomIcon,

                                    selected &&
                                        styles.bottomIconSelected
                                ]}
                            >
                                <Ionicons
                                    name={
                                        selected
                                            ? "home"
                                            : icon
                                    }

                                    size={23}

                                    color={
                                        selected
                                            ? colors.blue
                                            : colors.muted
                                    }

                                    accessible={false}
                                />
                            </View>

                            <Text
                                style={[
                                    styles.bottomLabel,
                                    {
                                        color: selected
                                            ? colors.blue
                                            : colors.muted
                                    }
                                ]}
                            >
                                {t(key)}
                            </Text>
                        </Pressable>
                    );
                }
            )}
        </View>
    );

    // ======================================
    // SIDE MENU
    // ======================================

    const renderMenu = () => (
        <Modal
            visible={menuVisible}

            transparent

            animationType="fade"

            onRequestClose={() =>
                setMenuVisible(false)
            }
        >
            <View style={styles.modalContainer}>
                <Pressable
                    accessibilityRole="button"

                    accessibilityLabel={t("close")}

                    style={styles.menuOverlay}

                    onPress={() =>
                        setMenuVisible(false)
                    }
                />

                <SafeAreaView
                    style={styles.menuPanel}

                    edges={[
                        "top",
                        "bottom",
                        "left"
                    ]}

                    accessibilityViewIsModal
                >
                    {/* SIDEBAR HEADER */}

                    <View style={styles.menuHeader}>
                        <View style={styles.menuHeaderContent}>
                            <Text style={styles.menuBrand}>
                                IMS Mobile
                            </Text>

                            <Text style={styles.menuSubtitle}>
                                {t("medicalIMS")}
                            </Text>
                        </View>

                        <AccessibleIconButton
                            icon="close-outline"

                            label={t("close")}

                            color={colors.headerText}

                            backgroundColor="transparent"

                            onPress={() =>
                                setMenuVisible(false)
                            }
                        />
                    </View>

                    {/* SIDEBAR CONTENT */}

                    <ScrollView
                        style={styles.menuScroll}

                        showsVerticalScrollIndicator={false}
                    >
                        {/* ACCOUNT INFORMATION */}

                        <View style={styles.menuAccount}>
                            <View style={styles.menuAvatar}>
                                <Text style={styles.menuInitials}>
                                    {initials}
                                </Text>
                            </View>

                            <View style={styles.menuAccountContent}>
                                <Text style={styles.menuAccountName}>
                                    {accountName}
                                </Text>

                                <Text style={styles.menuAccountRole}>
                                    {role}
                                </Text>
                            </View>
                        </View>

                        {/* MENU ITEMS */}

                        <View style={styles.menuItems}>
                            {MENU_ITEMS.map(
                                ([key, screen, icon]) => (
                                    <MenuRow
                                        key={screen}

                                        title={t(key)}

                                        icon={icon}

                                        selected={
                                            screen ===
                                            "Dashboard"
                                        }

                                        onPress={() =>
                                            openScreen(screen)
                                        }

                                        styles={styles}

                                        colors={colors}
                                    />
                                )
                            )}
                        </View>
                    </ScrollView>

                    {/* SIDEBAR FOOTER */}

                    <View style={styles.menuFooter}>
                        <Pressable
                            accessibilityRole="button"

                            accessibilityLabel={t("signOut")}

                            accessibilityState={{
                                disabled: loggingOut,
                                busy: loggingOut
                            }}

                            disabled={loggingOut}

                            onPress={confirmLogout}

                            style={({ pressed }) => [
                                styles.logoutButton,

                                {
                                    opacity:
                                        loggingOut ||
                                        pressed
                                            ? 0.6
                                            : 1
                                }
                            ]}
                        >
                            <Ionicons
                                name="log-out-outline"

                                size={23}

                                color={colors.red}

                                accessible={false}
                            />

                            <Text style={styles.logoutText}>
                                {loggingOut
                                    ? t("processing")
                                    : t("signOut")}
                            </Text>
                        </Pressable>

                        <Text style={styles.versionText}>
                            IMS Mobile • 1.0.0
                        </Text>
                    </View>
                </SafeAreaView>
            </View>
        </Modal>
    );

    // ======================================
    // MAIN SCREEN
    // ======================================

    return (
        <SafeAreaView
            style={styles.screen}

            edges={[
                "top",
                "bottom",
                "left",
                "right"
            ]}
        >
            {/* HEADER */}

            {renderHeader()}

            {/* DASHBOARD CONTENT */}

            <ScrollView
                style={styles.scroll}

                contentContainerStyle={
                    styles.scrollContainer
                }

                showsVerticalScrollIndicator={false}

                refreshControl={
                    <RefreshControl
                        refreshing={busy}

                        onRefresh={handleRefresh}

                        colors={[colors.blue]}

                        tintColor={colors.blue}
                    />
                }
            >
                <View style={styles.content}>
                    {/* WELCOME */}

                    {renderWelcome()}

                    {/* INVENTORY OVERVIEW */}

                    {renderInventory()}

                    {/* BARCODE SCANNER */}

                    {renderScanner()}

                    {/* QUICK ACTIONS */}

                    {renderQuickActions()}

                    {/* STOCK HEALTH */}

                    {renderStockHealth()}

                    {/* PROCUREMENT OVERVIEW */}

                    {!restricted &&
                        renderProcurement()}
                </View>
            </ScrollView>

            {/* BOTTOM NAVIGATION */}

            {renderBottomNavigation()}

            {/* SIDE MENU */}

            {renderMenu()}
        </SafeAreaView>
    );
}

// ==========================================
// RESPONSIVE STYLES
// ==========================================

function createStyles(
    colors,
    width,
    fontScale
) {
    const padding =
        width < 360
            ? 12
            : width >= 768
                ? 24
                : 16;

    return StyleSheet.create({
        // ==================================
        // SCREEN
        // ==================================

        screen: {
            flex: 1,
            backgroundColor: colors.primary
        },

        // ==================================
        // HEADER
        // ==================================

        header: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.primary,
            paddingHorizontal: 10,
            paddingVertical: 10,
            gap: 7
        },

        headerContent: {
            flex: 1,
            minWidth: 0
        },

        brand: {
            color: colors.headerText,
            fontSize: 21,
            fontWeight: "800"
        },

        headerSubtitle: {
            color: colors.headerMuted,
            fontSize: 12,
            marginTop: 3
        },

        headerAvatar: {
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: "#FFFFFF25",
            alignItems: "center",
            justifyContent: "center"
        },

        avatarText: {
            color: colors.headerText,
            fontSize: 15,
            fontWeight: "700"
        },

        // ==================================
        // SCROLL CONTENT
        // ==================================

        scroll: {
            flex: 1,
            backgroundColor: colors.background
        },

        scrollContainer: {
            flexGrow: 1
        },

        content: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            paddingHorizontal: padding,
            paddingTop: 16,
            paddingBottom: 24
        },

        // ==================================
        // WELCOME CARD
        // ==================================

        welcomeCard: {
            backgroundColor: colors.primary,
            borderRadius: 20,
            padding: 20,
            marginBottom: 24
        },

        welcomeTop: {
            flexDirection: "row",
            alignItems: "center",
            gap: 14
        },

        welcomeContent: {
            flex: 1,
            minWidth: 0
        },

        greeting: {
            color: colors.headerMuted,
            fontSize: 14,
            lineHeight: 22
        },

        welcomeName: {
            color: colors.headerText,
            fontSize: 28,
            fontWeight: "800",
            marginTop: 5
        },

        welcomeSubtitle: {
            color: colors.headerMuted,
            fontSize: 13,
            marginTop: 7
        },

        welcomeAvatar: {
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "#FFFFFF25",
            alignItems: "center",
            justifyContent: "center"
        },

        welcomeInitials: {
            color: colors.headerText,
            fontSize: 24,
            fontWeight: "800"
        },

        accountDivider: {
            height: 1,
            backgroundColor: "#FFFFFF25",
            marginVertical: 18
        },

        accountDetails: {
            flexDirection:
                fontScale >= 1.6
                    ? "column"
                    : "row",

            gap: 16
        },

        accountField: {
            flex: 1,
            minWidth: 0,
            gap: 5
        },

        accountLabel: {
            color: colors.headerMuted,
            fontSize: 11
        },

        accountValue: {
            color: colors.headerText,
            fontSize: 13,
            fontWeight: "600",
            lineHeight: 20
        },

        // ==================================
        // SECTION STYLES
        // ==================================

        section: {
            marginBottom: 24
        },

        sectionHeader: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
            gap: 8
        },

        sectionTitle: {
            color: colors.text,
            fontSize: 18,
            fontWeight: "800",
            flexShrink: 1
        },

        sectionAction: {
            minHeight: 48,
            justifyContent: "center",
            paddingHorizontal: 6
        },

        actionText: {
            color: colors.blue,
            fontSize: 13,
            fontWeight: "700"
        },

        // ==================================
        // INVENTORY OVERVIEW
        // ==================================

        feedbackContainer: {
            marginBottom: 12
        },

        additionalMetrics: {
            marginTop: 12
        },

        updatedText: {
            color: colors.muted,
            fontSize: 11,
            lineHeight: 18,
            marginTop: 12
        },

        // ==================================
        // BARCODE SCANNER
        // ==================================

        scannerCard: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.primary,
            borderRadius: 17,
            padding: 17,
            gap: 13,
            marginBottom: 24
        },

        scannerIcon: {
            width: 56,
            height: 56,
            borderRadius: 15,
            backgroundColor: "#FFFFFF20",
            alignItems: "center",
            justifyContent: "center"
        },

        scannerContent: {
            flex: 1,
            minWidth: 0
        },

        scannerTitle: {
            color: colors.headerText,
            fontSize: 16,
            fontWeight: "700"
        },

        scannerDescription: {
            color: colors.headerMuted,
            fontSize: 12,
            lineHeight: 19,
            marginTop: 5
        },

        // ==================================
        // QUICK ACTIONS
        // ==================================

        quickActionsCard: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 17,
            padding: 12
        },

        quickAction: {
            alignItems: "center",
            justifyContent: "flex-start",
            minHeight: 88,
            paddingVertical: 7,
            gap: 8
        },

        quickIcon: {
            width: 48,
            height: 48,
            borderRadius: 14,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        quickLabel: {
            color: colors.text,
            fontSize: 11,
            fontWeight: "600",
            textAlign: "center",
            lineHeight: 17
        },

        // ==================================
        // PROCUREMENT OVERVIEW
        // ==================================

        procurementCard: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 17,
            padding: 16
        },

        procurementTop: {
            flexDirection: "row",
            alignItems: "center",
            minHeight: 52,
            gap: 13
        },

        procurementIcon: {
            width: 52,
            height: 52,
            borderRadius: 14,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        procurementContent: {
            flex: 1,
            minWidth: 0,
            gap: 5
        },

        procurementLabel: {
            color: colors.muted,
            fontSize: 13,
            lineHeight: 20
        },

        procurementValue: {
            color: colors.text,
            fontSize: 28,
            fontWeight: "800"
        },

        procurementDivider: {
            height: 1,
            backgroundColor: colors.divider,
            marginVertical: 13
        },

        // ==================================
        // BOTTOM NAVIGATION
        // ==================================

        bottomNavigation: {
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            paddingHorizontal: 4,
            paddingVertical: 8
        },

        bottomItem: {
            flex: 1,
            minHeight: 52,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 2,
            gap: 5
        },

        bottomIcon: {
            minWidth: 42,
            minHeight: 30,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center"
        },

        bottomIconSelected: {
            backgroundColor: colors.blueLight
        },

        bottomLabel: {
            fontSize: 10,
            fontWeight: "600",
            textAlign: "center"
        },

        // ==================================
        // SIDEBAR MODAL
        // ==================================

        modalContainer: {
            flex: 1,
            flexDirection: "row"
        },

        menuOverlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: colors.overlay
        },

        menuPanel: {
            width: Math.min(
                width * 0.88,
                360
            ),

            backgroundColor: colors.surface
        },

        // ==================================
        // SIDEBAR HEADER
        // ==================================

        menuHeader: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.primary,
            padding: 16,
            gap: 10
        },

        menuHeaderContent: {
            flex: 1,
            minWidth: 0
        },

        menuBrand: {
            color: colors.headerText,
            fontSize: 23,
            fontWeight: "800"
        },

        menuSubtitle: {
            color: colors.headerMuted,
            fontSize: 11,
            lineHeight: 18,
            marginTop: 5
        },

        menuScroll: {
            flex: 1
        },

        // ==================================
        // SIDEBAR ACCOUNT
        // ==================================

        menuAccount: {
            flexDirection: "row",
            alignItems: "center",
            padding: 16,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            gap: 12,
            marginBottom: 8
        },

        menuAvatar: {
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center"
        },

        menuInitials: {
            color: colors.blue,
            fontSize: 18,
            fontWeight: "800"
        },

        menuAccountContent: {
            flex: 1,
            minWidth: 0
        },

        menuAccountName: {
            color: colors.text,
            fontSize: 15,
            fontWeight: "700"
        },

        menuAccountRole: {
            color: colors.muted,
            fontSize: 12,
            marginTop: 4
        },

        // ==================================
        // SIDEBAR MENU ITEMS
        // ==================================

        menuItems: {
            paddingHorizontal: 8,
            paddingBottom: 12,
            gap: 3
        },

        menuRow: {
            flexDirection: "row",
            alignItems: "center",
            minHeight: 52,
            paddingHorizontal: 14,
            paddingVertical: 11,
            gap: 12,
            borderRadius: 10
        },

        menuRowSelected: {
            backgroundColor: colors.blueLight
        },

        menuRowText: {
            flex: 1,
            fontSize: 14,
            fontWeight: "600",
            lineHeight: 21
        },

        // ==================================
        // SIDEBAR FOOTER
        // ==================================

        menuFooter: {
            borderTopWidth: 1,
            borderTopColor: colors.border,
            padding: 15
        },

        logoutButton: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 50,
            backgroundColor: colors.redLight,
            borderRadius: 12,
            gap: 9
        },

        logoutText: {
            color: colors.red,
            fontSize: 14,
            fontWeight: "700"
        },

        versionText: {
            color: colors.muted,
            fontSize: 11,
            textAlign: "center",
            marginTop: 12
        }
    });
}