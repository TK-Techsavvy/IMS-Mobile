
import React, {
    useState,
    useRef
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

// ==========================================
// SETTINGS COMPONENTS
// ==========================================

import {
    SettingsLayout,
    SettingsSection,
    SettingsRow,
    InfoBanner
} from "../components/SettingsUI";

import ConnectionStatusCard from
    "../components/ConnectionStatusCard";

import OfflineInventoryCard from
    "../components/OfflineInventoryCard";

import SynchronisationCard from
    "../components/SynchronisationCard";

import SecureStorageCard from
    "../components/SecureStorageCard";

// ==========================================
// ACCOUNT SERVICES
// ==========================================

import {
    getAccountName,
    getAccountInitials
} from "../services/accountService";

// ==========================================
// APPLICATION CONTEXTS
// ==========================================

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useSession
} from "../context/SessionContext";

import {
    useInactivity
} from "../context/InactivityContext";

import {
    LANGUAGES
} from "../localization/translations";

// ==========================================
// MAIN SETTINGS SCREEN
// ==========================================

export default function SettingsScreen({

    navigation,

    user,

    onLogout

}) {

    // ======================================
    // APPLICATION PREFERENCES
    // ======================================

    const {

        preferences,

        colors,

        t,

        storageError,

        formatDate,

        formatTime,

        formatDateTime,

        retrySavePreferences

    } = usePreferences();

    // ======================================
    // SESSION MANAGEMENT
    // ======================================

    const {

        isAuthenticated,

        expiresAt,

        signingOut: sessionSigningOut

    } = useSession();

    // ======================================
    // INACTIVITY MANAGEMENT
    // ======================================

    const {

        timeout,

        ready: inactivityReady,

        storageError: inactivityStorageError

    } = useInactivity();

    // ======================================
    // LOCAL STATE
    // ======================================

    const [signingOut, setSigningOut] =
        useState(false);

    const [retrying, setRetrying] =
        useState(false);

    const logoutRunning =
        useRef(false);

    const retryRunning =
        useRef(false);

    const logoutInProgress =
        signingOut || sessionSigningOut;

    // ======================================
    // SELECTED LANGUAGE
    // ======================================

    const selectedLanguage = LANGUAGES.find(

        language =>

            language.value ===
                preferences.language

    );

    // ======================================
    // ACCOUNT INFORMATION
    // ======================================

    const accountName =
        getAccountName(user);

    const accountInitials =
        getAccountInitials(user);

    const accountRole =
        user?.role || "User";

    const accountActive =
        String(user?.status || "")

            .trim()

            .toLowerCase() === "active";

    // ======================================
    // APPLICATION APPEARANCE
    // ======================================

    const appearance =
        preferences.appearance || "system";

    const appearanceIcon =

        appearance === "dark"

            ? "moon-outline"

            : appearance === "system"

                ? "phone-portrait-outline"

                : "sunny-outline";

    // ======================================
    // SESSION TIMEOUT
    // ======================================

    const timeoutSubtitle =

        inactivityReady

            ? t(

                "timeoutMinutes",

                { count: timeout }

            )

            : t("loading");

    // ======================================
    // SESSION EXPIRATION
    // ======================================

    const sessionExpiration =

        expiresAt

            ? formatDateTime(
                new Date(expiresAt)
            )

            : "—";

    // ======================================
    // SIGN OUT
    // ======================================

    const handleLogout = async () => {

        if (

            logoutRunning.current ||

            logoutInProgress

        ) {

            return;
        }

        logoutRunning.current = true;

        setSigningOut(true);

        try {

            await onLogout?.();

        } catch (error) {

            Alert.alert(

                t("error"),

                t(
                    error?.message ||
                    "secureStorageCleanupFailed"
                )

            );

        } finally {

            logoutRunning.current = false;

            setSigningOut(false);
        }
    };

    const confirmLogout = () => {

        if (logoutInProgress) {

            return;
        }

        Alert.alert(

            t("signOut"),

            t("signOutConfirm"),

            [

                {

                    text: t("cancel"),

                    style: "cancel"

                },

                {

                    text: t("signOut"),

                    style: "destructive",

                    onPress: handleLogout

                }

            ]

        );
    };

    // ======================================
    // RETRY PREFERENCE STORAGE
    // ======================================

    const handleRetryPreferences =
        async () => {

            if (retryRunning.current) {

                return;
            }

            retryRunning.current = true;

            setRetrying(true);

            try {

                await retrySavePreferences();

            } catch {

                Alert.alert(

                    t("error"),

                    t("preferencesSaveFailed")

                );

            } finally {

                retryRunning.current = false;

                setRetrying(false);
            }
        };

    // ======================================
    // MAIN INTERFACE
    // ======================================

    return (

        <SettingsLayout

            title={t("settings")}

            navigation={navigation}

        >

            {/* ===============================
                ACCOUNT PROFILE CARD
            ================================ */}

            <TouchableOpacity

                activeOpacity={0.8}

                accessibilityRole="button"

                accessibilityLabel={t("profile")}

                onPress={() =>

                    navigation.navigate("Profile")

                }

                style={[

                    styles.profileCard,

                    {

                        backgroundColor:
                            colors.surface,

                        borderColor:
                            colors.border

                    }

                ]}

            >

                <View

                    style={[

                        styles.avatar,

                        {

                            backgroundColor:
                                colors.blueLight

                        }

                    ]}

                >

                    <Text

                        style={[

                            styles.avatarText,

                            { color: colors.blue }

                        ]}

                    >

                        {accountInitials}

                    </Text>

                </View>

                <View style={styles.profileContent}>

                    <Text

                        style={[

                            styles.profileName,

                            { color: colors.text }

                        ]}

                        numberOfLines={1}

                    >

                        {accountName}

                    </Text>

                    <Text

                        style={[

                            styles.profileEmail,

                            { color: colors.muted }

                        ]}

                        numberOfLines={1}

                    >

                        {user?.email || "—"}

                    </Text>

                    <View style={styles.profileBadges}>

                        <View

                            style={[

                                styles.roleBadge,

                                {

                                    backgroundColor:
                                        colors.blueLight

                                }

                            ]}

                        >

                            <Text

                                style={[

                                    styles.roleText,

                                    { color: colors.blue }

                                ]}

                            >

                                {accountRole}

                            </Text>

                        </View>

                        {accountActive && (

                            <View

                                style={[

                                    styles.activeBadge,

                                    {

                                        backgroundColor:
                                            colors.greenLight

                                    }

                                ]}

                            >

                                <View

                                    style={[

                                        styles.statusDot,

                                        {

                                            backgroundColor:
                                                colors.green

                                        }

                                    ]}

                                />

                                <Text

                                    style={[

                                        styles.activeText,

                                        { color: colors.green }

                                    ]}

                                >

                                    {t("active")}

                                </Text>

                            </View>

                        )}

                    </View>

                </View>

                <Ionicons

                    name="chevron-forward"

                    size={20}

                    color={colors.muted}

                />

            </TouchableOpacity>

            {/* ===============================
                PREFERENCE STORAGE ERROR
            ================================ */}

            {!!storageError && (

                <View style={styles.errorContainer}>

                    <InfoBanner

                        message={t(storageError)}

                        danger

                    />

                    <TouchableOpacity

                        accessibilityRole="button"

                        disabled={retrying}

                        onPress={handleRetryPreferences}

                        style={[

                            styles.retryButton,

                            {

                                borderColor:
                                    colors.blue,

                                opacity:
                                    retrying ? 0.6 : 1

                            }

                        ]}

                    >

                        {retrying ? (

                            <ActivityIndicator

                                size="small"

                                color={colors.blue}

                            />

                        ) : (

                            <Ionicons

                                name="refresh-outline"

                                size={18}

                                color={colors.blue}

                            />

                        )}

                        <Text

                            style={[

                                styles.retryText,

                                { color: colors.blue }

                            ]}

                        >

                            {t("retry")}

                        </Text>

                    </TouchableOpacity>

                </View>

            )}

            {/* ===============================
                ACCOUNT AND SECURITY
            ================================ */}

            <SettingsSection

                title={t("accountSecurity")}

            >

                <SettingsRow

                    title={t("profile")}

                    subtitle={accountName}

                    icon="person-outline"

                    onPress={() =>

                        navigation.navigate("Profile")

                    }

                />

                <SettingsRow

                    title={t("changePassword")}

                    icon="lock-closed-outline"

                    onPress={() =>

                        navigation.navigate(
                            "ChangePassword"
                        )

                    }

                />

                <SettingsRow

                    title={t("notificationSettings")}

                    icon="notifications-outline"

                    onPress={() =>

                        navigation.navigate(
                            "NotificationSettings"
                        )

                    }

                />

            </SettingsSection>

            {/* ===============================
                SESSION SECURITY
            ================================ */}

            <SettingsSection

                title={t("sessionSecurity")}

            >

                <SettingsRow

                    title={t("sessionStatus")}

                    subtitle={

                        isAuthenticated

                            ? t("active")

                            : t("inactive")

                    }

                    icon="shield-checkmark-outline"

                    right={

                        <Ionicons

                            name={

                                isAuthenticated

                                    ? "checkmark-circle"

                                    : "alert-circle-outline"

                            }

                            size={23}

                            color={

                                isAuthenticated

                                    ? colors.green

                                    : colors.orange

                            }

                        />

                    }

                />

                <SettingsRow

                    title={t("sessionExpires")}

                    subtitle={sessionExpiration}

                    icon="time-outline"

                />

                <SettingsRow

                    title={t("persistentLogin")}

                    icon="key-outline"

                    right={

                        <Ionicons

                            name="shield-checkmark-outline"

                            size={21}

                            color={colors.green}

                        />

                    }

                />

                <SettingsRow

                    title={t("inactivityTimeout")}

                    subtitle={timeoutSubtitle}

                    icon="timer-outline"

                    onPress={() =>

                        navigation.navigate(
                            "SessionTimeout"
                        )

                    }

                />

            </SettingsSection>

            {!!inactivityStorageError && (

                <View style={styles.noticeContainer}>

                    <InfoBanner

                        message={
                            t(inactivityStorageError)
                        }

                        danger

                    />

                </View>

            )}

            {/* ===============================
                CONNECTION MANAGEMENT
            ================================ */}

            <ConnectionStatusCard />

            {/* ===============================
                OFFLINE INVENTORY
            ================================ */}

            <OfflineInventoryCard />

            {/* ===============================
                DATA SYNCHRONISATION
            ================================ */}

            <SynchronisationCard />

            {/* ===============================
                SECURE STORAGE
                PHASE 12.6.5
            ================================ */}

            <SecureStorageCard />

            {/* ===============================
                APPLICATION PREFERENCES
            ================================ */}

            <SettingsSection

                title={t("applicationPreferences")}

            >

                <SettingsRow

                    title={t("language")}

                    subtitle={

                        selectedLanguage?.label ||

                        selectedLanguage?.name ||

                        preferences.language

                    }

                    icon="language-outline"

                    onPress={() =>

                        navigation.navigate("Language")

                    }

                />

                <SettingsRow

                    title={t("appearance")}

                    subtitle={t(appearance)}

                    icon={appearanceIcon}

                    onPress={() =>

                        navigation.navigate("Appearance")

                    }

                />

                <SettingsRow

                    title={t("dateFormat")}

                    subtitle={

                        `${preferences.dateFormat} · ` +

                        formatDate(new Date())

                    }

                    icon="calendar-outline"

                    onPress={() =>

                        navigation.navigate("DateFormat")

                    }

                />

                <SettingsRow

                    title={t("timeZone")}

                    subtitle={

                        `${preferences.timezone} · ` +

                        formatTime(new Date())

                    }

                    icon="globe-outline"

                    onPress={() =>

                        navigation.navigate("TimeZone")

                    }

                />

            </SettingsSection>

            {/* ===============================
                APPLICATION INFORMATION
            ================================ */}

            <SettingsSection

                title={t("applicationInformation")}

            >

                <SettingsRow

                    title={t("about")}

                    icon="information-circle-outline"

                    onPress={() =>

                        navigation.navigate("About")

                    }

                />

            </SettingsSection>

            {/* ===============================
                SIGN OUT
            ================================ */}

            <TouchableOpacity

                accessibilityRole="button"

                disabled={logoutInProgress}

                onPress={confirmLogout}

                activeOpacity={0.8}

                style={[

                    styles.logoutButton,

                    {

                        backgroundColor:
                            colors.surface,

                        borderColor:
                            colors.red,

                        opacity:
                            logoutInProgress ? 0.6 : 1

                    }

                ]}

            >

                {logoutInProgress ? (

                    <ActivityIndicator

                        size="small"

                        color={colors.red}

                    />

                ) : (

                    <Ionicons

                        name="log-out-outline"

                        size={23}

                        color={colors.red}

                    />

                )}

                <Text

                    style={[

                        styles.logoutText,

                        { color: colors.red }

                    ]}

                >

                    {

                        logoutInProgress

                            ? t("signingOut")

                            : t("signOut")

                    }

                </Text>

            </TouchableOpacity>

            {/* ===============================
                FOOTER
            ================================ */}

            <View style={styles.footer}>

                <View

                    style={[

                        styles.footerIcon,

                        {

                            backgroundColor:
                                colors.blueLight

                        }

                    ]}

                >

                    <Ionicons

                        name="medical-outline"

                        size={21}

                        color={colors.blue}

                    />

                </View>

                <Text

                    style={[

                        styles.footerTitle,

                        { color: colors.text }

                    ]}

                >

                    IMS Mobile

                </Text>

                <Text

                    style={[

                        styles.footerSubtitle,

                        { color: colors.muted }

                    ]}

                >

                    Inventory Management System

                </Text>

            </View>

        </SettingsLayout>

    );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

    profileCard: {

        flexDirection: "row",

        alignItems: "center",

        borderWidth: 1,

        borderRadius: 18,

        padding: 18,

        gap: 14,

        marginBottom: 24

    },

    avatar: {

        width: 62,

        height: 62,

        borderRadius: 31,

        alignItems: "center",

        justifyContent: "center"

    },

    avatarText: {

        fontSize: 23,

        fontWeight: "800"

    },

    profileContent: {

        flex: 1,

        minWidth: 0

    },

    profileName: {

        fontSize: 17,

        fontWeight: "800"

    },

    profileEmail: {

        fontSize: 12,

        marginTop: 5

    },

    profileBadges: {

        flexDirection: "row",

        flexWrap: "wrap",

        alignItems: "center",

        gap: 6,

        marginTop: 9

    },

    roleBadge: {

        borderRadius: 6,

        paddingHorizontal: 8,

        paddingVertical: 5

    },

    roleText: {

        fontSize: 10,

        fontWeight: "700"

    },

    activeBadge: {

        flexDirection: "row",

        alignItems: "center",

        gap: 5,

        borderRadius: 6,

        paddingHorizontal: 8,

        paddingVertical: 5

    },

    statusDot: {

        width: 6,

        height: 6,

        borderRadius: 3

    },

    activeText: {

        fontSize: 10,

        fontWeight: "700"

    },

    errorContainer: {

        gap: 10,

        marginBottom: 20

    },

    retryButton: {

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "center",

        borderWidth: 1,

        borderRadius: 10,

        padding: 12,

        gap: 8

    },

    retryText: {

        fontSize: 13,

        fontWeight: "700"

    },

    noticeContainer: {

        marginBottom: 20

    },

    logoutButton: {

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "center",

        borderWidth: 1,

        borderRadius: 13,

        padding: 16,

        gap: 10,

        marginTop: 5,

        marginBottom: 25

    },

    logoutText: {

        fontSize: 15,

        fontWeight: "700"

    },

    footer: {

        alignItems: "center",

        paddingVertical: 20,

        paddingBottom: 30

    },

    footerIcon: {

        width: 43,

        height: 43,

        borderRadius: 13,

        alignItems: "center",

        justifyContent: "center",

        marginBottom: 12

    },

    footerTitle: {

        fontSize: 15,

        fontWeight: "800"

    },

    footerSubtitle: {

        fontSize: 11,

        marginTop: 5,

        textAlign: "center"

    }

});
