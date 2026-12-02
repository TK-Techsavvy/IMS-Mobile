
import React, {
    useState,
    useRef
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from "react-native";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import { loginUser } from "../api/api";

import useAppTheme from "../hooks/useAppTheme";

import {
    ThemedInput,
    ThemedButton,
    ThemedBanner
} from "../components/ThemedUI";

export default function LoginScreen({
    onLoginSuccess
}) {
    const {
        colors,
        styles,
        t
    } = useAppTheme(createStyles);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const requestRunning = useRef(false);

    const handleLogin = async () => {
        if (requestRunning.current) return;

        setError("");

        const cleanEmail = email.trim();

        if (!cleanEmail || !password) {
            setError(t("loginRequired"));
            return;
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                cleanEmail
            )
        ) {
            setError(t("invalidEmail"));
            return;
        }

        requestRunning.current = true;
        setLoading(true);

        try {
            const data = await loginUser(
                cleanEmail,
                password
            );

            if (!data?.user) {
                throw new Error(t("loginFailed"));
            }

            setPassword("");
            setShowPassword(false);

            onLoginSuccess(data.user);

        } catch (err) {
            setError(
                err.message || t("loginFailed")
            );
        } finally {
            requestRunning.current = false;
            setLoading(false);
        }
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={["top", "bottom"]}
        >
            <KeyboardAvoidingView
                style={styles.container}
                behavior={
                    Platform.OS === "ios"
                        ? "padding"
                        : undefined
                }
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* APPLICATION HEADER */}

                    <View style={styles.header}>
                        <View style={styles.logo}>
                            <Ionicons
                                name="medical"
                                size={48}
                                color={colors.blue}
                            />
                        </View>

                        <Text style={styles.title}>
                            IMS Mobile
                        </Text>

                        <Text style={styles.subtitle}>
                            {t("inventoryCompanion")}
                        </Text>

                        <Text style={styles.tagline}>
                            {t("loginTagline")}
                        </Text>
                    </View>

                    {/* LOGIN FORM */}

                    <View style={styles.form}>
                        <Text style={styles.welcome}>
                            {t("welcomeBack")}
                        </Text>

                        <Text style={styles.description}>
                            {t("loginDescription")}
                        </Text>

                        <ThemedInput
                            label={t("emailAddress")}
                            icon="mail-outline"
                            placeholder={t("enterEmail")}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="email"
                            textContentType="emailAddress"
                            value={email}
                            editable={!loading}
                            onChangeText={value => {
                                setEmail(value);
                                setError("");
                            }}
                            returnKeyType="next"
                            accessibilityLabel={
                                t("emailAddress")
                            }
                        />

                        <ThemedInput
                            label={t("password")}
                            icon="lock-closed-outline"
                            placeholder={
                                t("enterPassword")
                            }
                            secureTextEntry={
                                !showPassword
                            }
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="current-password"
                            textContentType="password"
                            value={password}
                            editable={!loading}
                            onChangeText={value => {
                                setPassword(value);
                                setError("");
                            }}
                            onSubmitEditing={handleLogin}
                            returnKeyType="go"
                            accessibilityLabel={
                                t("password")
                            }
                            right={
                                <TouchableOpacity
                                    onPress={() =>
                                        setShowPassword(
                                            previous =>
                                                !previous
                                        )
                                    }
                                    style={styles.eyeButton}
                                    accessibilityRole="button"
                                    accessibilityLabel={
                                        showPassword
                                            ? t("hidePassword")
                                            : t("showPassword")
                                    }
                                >
                                    <Ionicons
                                        name={
                                            showPassword
                                                ? "eye-off-outline"
                                                : "eye-outline"
                                        }
                                        size={23}
                                        color={colors.blue}
                                    />
                                </TouchableOpacity>
                            }
                        />

                        {!!error && (
                            <ThemedBanner
                                type="danger"
                                message={error}
                            />
                        )}

                        <ThemedButton
                            title={t("signIn")}
                            icon="log-in-outline"
                            loading={loading}
                            disabled={loading}
                            onPress={handleLogin}
                            style={{
                                marginTop: 12
                            }}
                        />

                        <Text style={styles.footer}>
                            IMS Mobile • {t("version")} 1.0.0
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

function createStyles(colors, isDark) {
    return StyleSheet.create({
        safeArea: {
            flex: 1,
            backgroundColor: colors.primary
        },
        container: {
            flex: 1,
            backgroundColor: colors.background
        },
        scroll: {
            flexGrow: 1
        },
        header: {
            backgroundColor: colors.primary,
            minHeight: 290,
            justifyContent: "center",
            alignItems: "center",
            padding: 30,
            borderBottomLeftRadius: 35,
            borderBottomRightRadius: 35
        },
        logo: {
            width: 75,
            height: 75,
            borderRadius: 40,
            backgroundColor: colors.white,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 15
        },
        title: {
            color: colors.headerText,
            fontSize: 30,
            fontWeight: "800"
        },
        subtitle: {
            color: colors.headerMuted,
            fontSize: 14,
            marginTop: 7,
            textAlign: "center"
        },
        tagline: {
            color: colors.headerText,
            fontSize: 13,
            marginTop: 25,
            textAlign: "center"
        },
        form: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            marginHorizontal: 20,
            marginTop: -5,
            marginBottom: 30,
            padding: 25,
            borderRadius: 20,
            elevation: isDark ? 0 : 4
        },
        welcome: {
            fontSize: 24,
            fontWeight: "800",
            color: colors.text
        },
        description: {
            color: colors.muted,
            fontSize: 13,
            lineHeight: 20,
            marginTop: 7,
            marginBottom: 25
        },
        eyeButton: {
            minWidth: 40,
            minHeight: 44,
            justifyContent: "center",
            alignItems: "center"
        },
        footer: {
            color: colors.muted,
            textAlign: "center",
            marginTop: 25,
            fontSize: 12
        }
    });
}
