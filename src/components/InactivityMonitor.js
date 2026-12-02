import React from "react";

import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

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
    formatCountdown
} from "../services/inactivityService";

export default function InactivityMonitor({
    children
}) {
    const {
        colors,
        t
    } = usePreferences();

    const {
        isAuthenticated,
        signOut
    } = useSession();

    const {
        warningVisible,
        remainingTime,
        recordActivity,
        continueSession
    } = useInactivity();

    const styles = createStyles(colors);

    return (
        <View
            style={styles.container}
            onStartShouldSetResponderCapture={() => {
                recordActivity();
                return false;
            }}
            onMoveShouldSetResponderCapture={() => {
                recordActivity();
                return false;
            }}
        >
            {children}

            <Modal
                visible={
                    isAuthenticated &&
                    warningVisible
                }
                transparent
                animationType="fade"
                onRequestClose={() => {}}
            >
                <View style={styles.overlay}>
                    <View style={styles.dialog}>
                        <View style={styles.iconBox}>
                            <Ionicons
                                name="time-outline"
                                size={34}
                                color={colors.orange}
                            />
                        </View>

                        <Text style={styles.title}>
                            {t("inactivityWarning")}
                        </Text>

                        <Text style={styles.message}>
                            {t("inactivityWarningMessage")}
                        </Text>

                        <Text
                            style={styles.countdown}
                            accessibilityLabel={
                                formatCountdown(
                                    remainingTime
                                )
                            }
                        >
                            {formatCountdown(
                                remainingTime
                            )}
                        </Text>

                        <TouchableOpacity
                            style={styles.continueButton}
                            onPress={continueSession}
                            accessibilityRole="button"
                        >
                            <Text style={styles.buttonText}>
                                {t("continueSession")}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.logoutButton}
                            onPress={() =>
                                signOut("logout")
                            }
                            accessibilityRole="button"
                        >
                            <Text style={styles.logoutText}>
                                {t("signOutNow")}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        container: {
            flex: 1
        },

        overlay: {
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.6)",
            justifyContent: "center",
            alignItems: "center",
            padding: 24
        },

        dialog: {
            width: "100%",
            maxWidth: 380,
            backgroundColor: colors.surface,
            borderRadius: 24,
            padding: 24,
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.border
        },

        iconBox: {
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: colors.orangeLight,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 18
        },

        title: {
            color: colors.text,
            fontSize: 22,
            fontWeight: "800",
            textAlign: "center"
        },

        message: {
            color: colors.muted,
            fontSize: 14,
            lineHeight: 21,
            textAlign: "center",
            marginTop: 10
        },

        countdown: {
            fontSize: 42,
            fontWeight: "800",
            color: colors.orange,
            fontVariant: ["tabular-nums"],
            marginVertical: 22
        },

        continueButton: {
            width: "100%",
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
            backgroundColor: colors.button
        },

        buttonText: {
            color: colors.buttonText,
            fontWeight: "700",
            fontSize: 15
        },

        logoutButton: {
            width: "100%",
            alignItems: "center",
            padding: 15,
            marginTop: 5
        },

        logoutText: {
            color: colors.red,
            fontWeight: "700",
            fontSize: 14
        }
    });
}