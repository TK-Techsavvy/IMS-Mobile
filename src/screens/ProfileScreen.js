
import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    SettingsLayout,
    SettingsSection,
    SettingsRow,
    InfoBanner,
    PrimaryButton
} from "../components/SettingsUI";

import {
    ThemedBadge
} from "../components/ThemedUI";

import {
    getAccountName,
    getAccountInitials
} from "../services/accountService";

import useAppTheme from "../hooks/useAppTheme";

export default function ProfileScreen({
    navigation,
    user
}) {
    const {
        styles,
        t
    } = useAppTheme(createStyles);

    const display = value =>
        value === null ||
        value === undefined ||
        value === ""
            ? t("notProvided")
            : String(value);

    const accountStatus = String(
        user?.status || ""
    ).trim().toLowerCase();

    const accountRole = String(
        user?.role || ""
    ).trim().toLowerCase();

    const statusLabel =
        accountStatus === "active"
            ? t("active")
            : accountStatus === "inactive"
                ? t("inactive")
                : display(user?.status);

    const roleLabel =
        accountRole === "administrator"
            ? t("administrator")
            : display(user?.role);

    return (
        <SettingsLayout
            title={t("myProfile")}
            subtitle={t("accountInformation")}
            navigation={navigation}
        >
            {/* PROFILE HEADER */}

            <View style={styles.profileHeader}>
                <View style={styles.avatar}>
                    <Text style={styles.initials}>
                        {getAccountInitials(user)}
                    </Text>
                </View>

                <Text style={styles.name}>
                    {getAccountName(user)}
                </Text>

                <Text style={styles.role}>
                    {roleLabel}
                </Text>

                <View style={styles.badgeContainer}>
                    <ThemedBadge
                        label={statusLabel}
                        type={
                            accountStatus === "active"
                                ? "success"
                                : accountStatus === "inactive"
                                    ? "danger"
                                    : "neutral"
                        }
                        icon={
                            accountStatus === "active"
                                ? "checkmark-circle-outline"
                                : "information-circle-outline"
                        }
                    />
                </View>
            </View>

            {/* PERSONAL INFORMATION */}

            <SettingsSection
                title={t("personalInformation")}
            >
                <SettingsRow
                    title={t("fullName")}
                    subtitle={getAccountName(user)}
                    icon="person-outline"
                />

                <SettingsRow
                    title={t("emailAddress")}
                    subtitle={display(user?.email)}
                    icon="mail-outline"
                />

                <SettingsRow
                    title={t("phoneNumber")}
                    subtitle={display(user?.phone)}
                    icon="call-outline"
                />

                <SettingsRow
                    title={t("department")}
                    subtitle={display(user?.department)}
                    icon="business-outline"
                />
            </SettingsSection>

            {/* ACCOUNT INFORMATION */}

            <SettingsSection
                title={t("accountInformation")}
            >
                <SettingsRow
                    title={t("userId")}
                    subtitle={display(
                        user?.userId ??
                        user?.user_id ??
                        user?.id
                    )}
                    icon="id-card-outline"
                />

                <SettingsRow
                    title={t("accountRole")}
                    subtitle={roleLabel}
                    icon="shield-checkmark-outline"
                />

                <SettingsRow
                    title={t("accountStatus")}
                    subtitle={statusLabel}
                    icon="checkmark-circle-outline"
                />
            </SettingsSection>

            <InfoBanner
                message={t("profileNotice")}
            />

            <PrimaryButton
                title={t("changePassword")}
                onPress={() =>
                    navigation.navigate(
                        "ChangePassword"
                    )
                }
            />
        </SettingsLayout>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        profileHeader: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 17,
            alignItems: "center",
            padding: 27,
            marginBottom: 24
        },
        avatar: {
            width: 86,
            height: 86,
            borderRadius: 43,
            backgroundColor: colors.blueLight,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 15
        },
        initials: {
            color: colors.blue,
            fontSize: 31,
            fontWeight: "800"
        },
        name: {
            color: colors.text,
            fontSize: 22,
            fontWeight: "800",
            textAlign: "center"
        },
        role: {
            color: colors.muted,
            fontSize: 13,
            marginTop: 8
        },
        badgeContainer: {
            marginTop: 13
        }
    });
}
