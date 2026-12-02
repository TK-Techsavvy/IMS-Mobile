
import React, {
    useCallback,
    useEffect
} from "react";

import {
    View,
    Text,
    Alert,
    StatusBar,
    ActivityIndicator,
    StyleSheet
} from "react-native";

import {
    SafeAreaProvider
} from "react-native-safe-area-context";

// ==========================================
// SCREENS AND NAVIGATION
// ==========================================

import LoginScreen from
    "./src/screens/LoginScreen";

import AppNavigator from
    "./src/navigation/AppNavigator";

// ==========================================
// COMPONENTS
// ==========================================

import InactivityMonitor from
    "./src/components/InactivityMonitor";

import ConnectionBanner from
    "./src/components/ConnectionBanner";

// ==========================================
// APPLICATION CONTEXTS
// ==========================================

import {
    PreferencesProvider,
    usePreferences
} from "./src/context/PreferencesContext";

import {
    SessionProvider,
    useSession
} from "./src/context/SessionContext";

import {
    InactivityProvider,
    useInactivity
} from "./src/context/InactivityContext";

import {
    NetworkProvider
} from "./src/context/NetworkContext";

// ==========================================
// SERVICES
// ==========================================

import {
    saveLastActivity
} from "./src/services/inactivityService";

import {
    getStoredUser
} from "./src/services/sessionService";

// ==========================================
// APPLICATION LOADING
// ==========================================

function ApplicationLoadingScreen({
    message
}) {

    const {
        colors
    } = usePreferences();

    return (

        <View
            style={[
                styles.loadingContainer,
                {
                    backgroundColor:
                        colors.background
                }
            ]}
        >

            <View
                style={[
                    styles.logoContainer,
                    {
                        backgroundColor:
                            colors.primary
                    }
                ]}
            >

                <Text style={styles.logoText}>
                    IMS
                </Text>

            </View>

            <Text
                style={[
                    styles.applicationName,
                    {
                        color: colors.text
                    }
                ]}
            >
                IMS Mobile
            </Text>

            <ActivityIndicator
                size="large"
                color={colors.blue}
                style={styles.spinner}
            />

            <Text
                style={[
                    styles.loadingText,
                    {
                        color: colors.muted
                    }
                ]}
            >
                {message}
            </Text>

        </View>

    );

}

// ==========================================
// MAIN APPLICATION
// ==========================================

function MainApplication() {

    // ======================================
    // APPLICATION PREFERENCES
    // ======================================

    const {
        ready: preferencesReady,
        colors,
        isDark,
        t
    } = usePreferences();

    // ======================================
    // SESSION MANAGEMENT
    // ======================================

    const {
        user,
        ready: sessionReady,
        signingOut,
        sessionError,
        signOutReason,
        completeLogin,
        signOut,
        dismissSessionNotice,
        dismissSessionError
    } = useSession();

    // ======================================
    // INACTIVITY MANAGEMENT
    // ======================================

    const {
        ready: inactivityReady
    } = useInactivity();

    // ======================================
    // SESSION NOTIFICATIONS
    // ======================================

    useEffect(() => {

        if (
            !preferencesReady ||
            !sessionReady ||
            !signOutReason
        ) {
            return;
        }

        switch (signOutReason) {

            case "expired":

                Alert.alert(
                    t("sessionExpired"),
                    t("sessionExpiredMessage")
                );

                break;

            case "invalid":

                Alert.alert(
                    t("sessionInvalid"),
                    t("sessionInvalidMessage")
                );

                break;

            case "inactivity":

                Alert.alert(
                    t("inactivitySignedOut"),
                    t("inactivitySignedOutMessage")
                );

                break;

            default:

                break;

        }

        dismissSessionNotice();

    }, [
        preferencesReady,
        sessionReady,
        signOutReason,
        dismissSessionNotice,
        t
    ]);

    // ======================================
    // STORAGE ERRORS
    // ======================================

    useEffect(() => {

        if (
            !preferencesReady ||
            !sessionError
        ) {
            return;
        }

        Alert.alert(
            t("error"),
            t(sessionError)
        );

        dismissSessionError();

    }, [
        preferencesReady,
        sessionError,
        dismissSessionError,
        t
    ]);

    // ======================================
    // LOGIN SUCCESS
    // ======================================

    const handleLoginSuccess =
        useCallback(async () => {

            try {

                const savedUser =
                    await getStoredUser();

                if (!savedUser) {

                    throw new Error(
                        "Invalid saved session."
                    );

                }

                // A successful login starts
                // a new inactivity period.

                await saveLastActivity(
                    savedUser,
                    Date.now()
                );

                await completeLogin();

            } catch (error) {

                console.warn(
                    "Session restoration failed:",
                    error?.message
                );

                await signOut("logout");

                Alert.alert(
                    t("error"),
                    t("sessionRestoreFailed")
                );

            }

        }, [
            completeLogin,
            signOut,
            t
        ]);

    // ======================================
    // LOGOUT
    // ======================================

    const handleLogout =
        useCallback(async () => {

            await signOut("logout");

        }, [signOut]);

    // ======================================
    // APPLICATION LOADING
    // ======================================

    if (
        !preferencesReady ||
        !sessionReady
    ) {

        return (

            <ApplicationLoadingScreen
                message={t("restoringSession")}
            />

        );

    }

    // ======================================
    // SIGNING OUT
    // ======================================

    if (signingOut) {

        return (

            <ApplicationLoadingScreen
                message={t("signingOut")}
            />

        );

    }

    // ======================================
    // INACTIVITY INITIALISATION
    // ======================================

    if (user && !inactivityReady) {

        return (

            <ApplicationLoadingScreen
                message={t("checkingSession")}
            />

        );

    }

    // ======================================
    // APPLICATION CONTENT
    // ======================================

    const applicationContent = (

        <View
            style={[
                styles.applicationContainer,
                {
                    backgroundColor:
                        colors.background
                }
            ]}
        >

            {/* GLOBAL CONNECTION MONITORING */}

            <ConnectionBanner />

            {/* AUTHENTICATED APPLICATION */}

            {user ? (

                <AppNavigator

                    key={`user-${
                        user.userId ??
                        user.user_id ??
                        user.id
                    }`}

                    user={user}

                    onLogout={handleLogout}

                />

            ) : (

                <LoginScreen

                    onLoginSuccess={
                        handleLoginSuccess
                    }

                />

            )}

        </View>

    );

    // ======================================
    // APPLICATION INTERFACE
    // ======================================

    return (

        <>

            <StatusBar

                barStyle={
                    isDark
                        ? "light-content"
                        : colors.statusBar ||
                          "light-content"
                }

                backgroundColor={
                    colors.primary
                }

            />

            {user ? (

                <InactivityMonitor>

                    {applicationContent}

                </InactivityMonitor>

            ) : (

                applicationContent

            )}

        </>

    );

}

// ==========================================
// ROOT APPLICATION
// ==========================================

export default function App() {

    return (

        <SafeAreaProvider>

            <PreferencesProvider>

                <NetworkProvider>

                    <SessionProvider>

                        <InactivityProvider>

                            <MainApplication />

                        </InactivityProvider>

                    </SessionProvider>

                </NetworkProvider>

            </PreferencesProvider>

        </SafeAreaProvider>

    );

}

// ==========================================
// APPLICATION STYLES
// ==========================================

const styles = StyleSheet.create({

    applicationContainer: {
        flex: 1
    },

    loadingContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24
    },

    logoContainer: {
        width: 90,
        height: 90,
        borderRadius: 24,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20
    },

    logoText: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "800",
        letterSpacing: 1
    },

    applicationName: {
        fontSize: 25,
        fontWeight: "800",
        marginBottom: 10
    },

    spinner: {
        marginTop: 20,
        marginBottom: 16
    },

    loadingText: {
        fontSize: 14,
        textAlign: "center",
        lineHeight: 21
    }

});
