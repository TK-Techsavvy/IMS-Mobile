
import React, {
    useState,
    useRef
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    SettingsLayout,
    InfoBanner
} from "../components/SettingsUI";

import {
    ThemedInput,
    ThemedButton,
    ThemedCard,
    ThemedBanner
} from "../components/ThemedUI";

import {
    validatePassword,
    changeAccountPassword
} from "../services/accountService";

import useAppTheme from "../hooks/useAppTheme";

// Calculate UTF-8 bytes without requiring
// an additional package.
function getPasswordBytes(value) {
    let bytes = 0;

    for (const character of value) {
        const code = character.codePointAt(0);

        if (code <= 0x7F) {
            bytes += 1;
        } else if (code <= 0x7FF) {
            bytes += 2;
        } else if (code <= 0xFFFF) {
            bytes += 3;
        } else {
            bytes += 4;
        }
    }

    return bytes;
}

function PasswordField({
    label,
    value,
    onChangeText,
    visible,
    onToggle,
    disabled,
    current = false
}) {
    const {
        colors,
        t
    } = useAppTheme();

    return (
        <ThemedInput
            label={label}
            icon="lock-closed-outline"
            placeholder={label}
            value={value}
            onChangeText={onChangeText}
            secureTextEntry={!visible}
            editable={!disabled}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={
                current
                    ? "current-password"
                    : "new-password"
            }
            textContentType={
                current
                    ? "password"
                    : "newPassword"
            }
            accessibilityLabel={label}
            right={
                <TouchableOpacity
                    onPress={onToggle}
                    style={{
                        minWidth: 40,
                        minHeight: 44,
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={
                        visible
                            ? t("hidePassword")
                            : t("showPassword")
                    }
                >
                    <Ionicons
                        name={
                            visible
                                ? "eye-off-outline"
                                : "eye-outline"
                        }
                        size={22}
                        color={colors.blue}
                    />
                </TouchableOpacity>
            }
        />
    );
}

export default function ChangePasswordScreen({
    navigation,
    user,
    onLogout
}) {
    const {
        colors,
        styles,
        t
    } = useAppTheme(createStyles);

    const [currentPassword, setCurrentPassword] =
        useState("");

    const [newPassword, setNewPassword] =
        useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [showCurrent, setShowCurrent] =
        useState(false);

    const [showNew, setShowNew] =
        useState(false);

    const [showConfirm, setShowConfirm] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [changed, setChanged] =
        useState(false);

    const [error, setError] =
        useState("");

    const requestRunning = useRef(false);

    const requirements = [
        {
            key: "minimumPassword",
            valid: newPassword.length >= 12
        },
        {
            key: "matchingPasswords",
            valid:
                newPassword.length > 0 &&
                newPassword === confirmPassword
        },
        {
            key: "differentPassword",
            valid:
                currentPassword.length > 0 &&
                newPassword.length > 0 &&
                currentPassword !== newPassword
        },
        {
            key: "passwordSpaces",
            valid:
                newPassword.length > 0 &&
                newPassword === newPassword.trim()
        },
        {
            key: "passwordMaximum",
            valid:
                newPassword.length > 0 &&
                getPasswordBytes(newPassword) <= 72
        }
    ];

    const getValidationError = () => {
        if (
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return t("completePasswordFields");
        }

        if (newPassword.length < 12) {
            return t("minimumPassword");
        }

        if (newPassword !== confirmPassword) {
            return t("passwordMismatch");
        }

        if (currentPassword === newPassword) {
            return t("differentPassword");
        }

        if (
            newPassword !== newPassword.trim()
        ) {
            return t("passwordSpaces");
        }

        if (
            getPasswordBytes(newPassword) > 72
        ) {
            return t("passwordMaximum");
        }

        // Preserve validation from accountService.
        return validatePassword(
            currentPassword,
            newPassword,
            confirmPassword
        );
    };

    const handleChangePassword = async () => {
        if (
            requestRunning.current ||
            changed
        ) {
            return;
        }

        setError("");

        const validationError =
            getValidationError();

        if (validationError) {
            setError(validationError);
            return;
        }

        requestRunning.current = true;
        setLoading(true);

        try {
            await changeAccountPassword(
                user,
                currentPassword,
                newPassword
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setShowCurrent(false);
            setShowNew(false);
            setShowConfirm(false);

            setChanged(true);

            Alert.alert(
                t("passwordChanged"),
                t("passwordChangedMessage"),
                [
                    {
                        text: t("signOut"),
                        onPress: onLogout
                    }
                ],
                {
                    cancelable: false
                }
            );

        } catch (err) {
            setError(
                err.message ||
                t("passwordChangeFailed")
            );
        } finally {
            requestRunning.current = false;
            setLoading(false);
        }
    };

    return (
        <SettingsLayout
            title={t("changePassword")}
            subtitle={t("security")}
            navigation={navigation}
        >
            {/* SECURITY HEADER */}

            <View style={styles.hero}>
                <View style={styles.heroIcon}>
                    <Ionicons
                        name="shield-checkmark-outline"
                        size={40}
                        color={colors.blue}
                    />
                </View>

                <Text style={styles.heroTitle}>
                    {t("protectAccount")}
                </Text>

                <Text style={styles.heroSubtitle}>
                    {t("passwordDescription")}
                </Text>
            </View>

            {changed ? (
                <>
                    <ThemedBanner
                        type="success"
                        message={
                            t("passwordChangedMessage")
                        }
                    />

                    <ThemedButton
                        title={t("signOut")}
                        icon="log-out-outline"
                        onPress={onLogout}
                    />
                </>
            ) : (
                <>
                    {/* PASSWORD FORM */}

                    <ThemedCard>
                        <PasswordField
                            label={t("currentPassword")}
                            value={currentPassword}
                            onChangeText={value => {
                                setCurrentPassword(value);
                                setError("");
                            }}
                            visible={showCurrent}
                            onToggle={() =>
                                setShowCurrent(
                                    previous => !previous
                                )
                            }
                            disabled={loading}
                            current
                        />

                        <PasswordField
                            label={t("newPassword")}
                            value={newPassword}
                            onChangeText={value => {
                                setNewPassword(value);
                                setError("");
                            }}
                            visible={showNew}
                            onToggle={() =>
                                setShowNew(
                                    previous => !previous
                                )
                            }
                            disabled={loading}
                        />

                        <PasswordField
                            label={t("confirmPassword")}
                            value={confirmPassword}
                            onChangeText={value => {
                                setConfirmPassword(value);
                                setError("");
                            }}
                            visible={showConfirm}
                            onToggle={() =>
                                setShowConfirm(
                                    previous => !previous
                                )
                            }
                            disabled={loading}
                        />
                    </ThemedCard>

                    {/* PASSWORD REQUIREMENTS */}

                    <ThemedCard>
                        <Text style={
                            styles.requirementTitle
                        }>
                            {t("passwordRequirements")}
                        </Text>

                        {requirements.map(item => (
                            <View
                                key={item.key}
                                style={
                                    styles.requirementRow
                                }
                            >
                                <Ionicons
                                    name={
                                        item.valid
                                            ? "checkmark-circle"
                                            : "ellipse-outline"
                                    }
                                    size={20}
                                    color={
                                        item.valid
                                            ? colors.green
                                            : colors.muted
                                    }
                                />

                                <Text style={[
                                    styles.requirementText,
                                    {
                                        color: item.valid
                                            ? colors.green
                                            : colors.muted
                                    }
                                ]}>
                                    {t(item.key)}
                                </Text>
                            </View>
                        ))}
                    </ThemedCard>

                    {!!error && (
                        <ThemedBanner
                            type="danger"
                            message={error}
                        />
                    )}

                    <InfoBanner
                        message={
                            t("passwordSessionNotice")
                        }
                    />

                    <ThemedButton
                        title={t("changePassword")}
                        icon="shield-checkmark-outline"
                        onPress={handleChangePassword}
                        loading={loading}
                        disabled={loading}
                    />
                </>
            )}
        </SettingsLayout>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        hero: {
            alignItems: "center",
            marginBottom: 24,
            padding: 15
        },
        heroIcon: {
            width: 80,
            height: 80,
            borderRadius: 24,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16
        },
        heroTitle: {
            color: colors.text,
            fontSize: 22,
            fontWeight: "800",
            textAlign: "center"
        },
        heroSubtitle: {
            color: colors.muted,
            fontSize: 13,
            lineHeight: 21,
            textAlign: "center",
            marginTop: 8
        },
        requirementTitle: {
            color: colors.text,
            fontSize: 15,
            fontWeight: "700",
            marginBottom: 15
        },
        requirementRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 13
        },
        requirementText: {
            flex: 1,
            fontSize: 12,
            lineHeight: 18
        }
    });
}
