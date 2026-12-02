import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    SettingsLayout,
    SettingsSection,
    SettingsRow,
    InfoBanner
} from "../components/SettingsUI";

import {
    ThemedCard
} from "../components/ThemedUI";

import ProjectDiagnosticsPanel from
    "../components/ProjectDiagnosticsPanel";

import DesignSystemPreview from
    "../components/DesignSystemPreview";

import UIRefinementPreview from
    "../components/UIRefinementPreview";

import useAppTheme from
    "../hooks/useAppTheme";

// ==========================================
// ABOUT SCREEN
// ==========================================

export default function AboutScreen({
    navigation
}) {
    const {
        colors,
        styles,
        t
    } = useAppTheme(createStyles);

    return (
        <SettingsLayout
            title={t("about")}

            subtitle={t("applicationInformation")}

            navigation={navigation}
        >
            {/* APPLICATION HEADER */}

            <View style={styles.hero}>
                <View style={styles.logo}>
                    <Ionicons
                        name="medical"
                        size={47}
                        color={colors.primary}
                        accessible={false}
                    />
                </View>

                <Text
                    accessibilityRole="header"
                    style={styles.title}
                >
                    IMS Mobile
                </Text>

                <Text style={styles.subtitle}>
                    {t("medicalIMS")}
                </Text>

                <View style={styles.versionBadge}>
                    <Text style={styles.version}>
                        {t("version")} 1.0.0
                    </Text>
                </View>
            </View>

            {/* APPLICATION DESCRIPTION */}

            <ThemedCard
                style={{ marginBottom: 23 }}
            >
                <Text
                    accessibilityRole="header"
                    style={styles.descriptionTitle}
                >
                    {t("aboutApplication")}
                </Text>

                <Text style={styles.description}>
                    {t("aboutDescription")}
                </Text>
            </ThemedCard>

            {/* PROJECT INFORMATION */}

            <SettingsSection
                title={t("projectInformation")}
            >
                <SettingsRow
                    title="Project 25"

                    subtitle="Mobile Companion App for IMS"

                    icon="school-outline"
                />

                <SettingsRow
                    title={t("mobileFramework")}

                    subtitle="React Native and Expo"

                    icon="phone-portrait-outline"
                />

                <SettingsRow
                    title={t("backend")}

                    subtitle="Node.js and Express"

                    icon="server-outline"
                />

                <SettingsRow
                    title={t("database")}

                    subtitle="PostgreSQL"

                    icon="layers-outline"
                />

                <SettingsRow
                    title={t("authentication")}

                    subtitle={
                        t("secureSessionStorage")
                    }

                    icon="shield-checkmark-outline"
                />
            </SettingsSection>

            {/* SECURITY AND STORAGE */}

            <SettingsSection
                title={t("secureStorage")}
            >
                <SettingsRow
                    title={t("encryptedInventory")}

                    subtitle="AES-256-GCM"

                    icon="lock-closed-outline"
                />

                <SettingsRow
                    title={t("encryptionKeyStorage")}

                    subtitle="Expo SecureStore"

                    icon="key-outline"
                />

                <SettingsRow
                    title={t("offlineInventory")}

                    subtitle="SQLite"

                    icon="cloud-download-outline"
                />

                <SettingsRow
                    title={t("cacheValidity")}

                    subtitle="24 hours"

                    icon="time-outline"
                />

                <SettingsRow
                    title={t("offlineReadOnlyAccess")}

                    subtitle={
                        t("offlineReadOnlyAccessDescription")
                    }

                    icon="eye-outline"
                />
            </SettingsSection>

            {/* DEVELOPMENT DIAGNOSTICS */}

            {__DEV__ && (
                <>
                    <ProjectDiagnosticsPanel/>

                    <DesignSystemPreview/>

                    <UIRefinementPreview/>
                </>
            )}

            {/* CONFIDENTIALITY NOTICE */}

            <InfoBanner
                message={t("confidentialityNotice")}
            />

            {/* FOOTER */}

            <Text style={styles.footer}>
                IMS Mobile • {t("academicProject")}
            </Text>
        </SettingsLayout>
    );
}

// ==========================================
// DYNAMIC THEME STYLES
// ==========================================

function createStyles(colors) {
    return StyleSheet.create({
        hero: {
            backgroundColor: colors.primary,
            borderRadius: 17,
            padding: 28,
            alignItems: "center",
            marginBottom: 20
        },

        logo: {
            width: 87,
            height: 87,
            borderRadius: 24,
            backgroundColor: colors.white,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 17
        },

        title: {
            color: colors.headerText,
            fontSize: 27,
            fontWeight: "800",
            textAlign: "center"
        },

        subtitle: {
            color: colors.headerMuted,
            fontSize: 13,
            textAlign: "center",
            lineHeight: 20,
            marginTop: 8
        },

        versionBadge: {
            backgroundColor: "#FFFFFF20",
            borderRadius: 20,
            paddingHorizontal: 15,
            paddingVertical: 8,
            marginTop: 17
        },

        version: {
            color: colors.headerText,
            fontSize: 12,
            fontWeight: "600",
            textAlign: "center"
        },

        descriptionTitle: {
            color: colors.text,
            fontSize: 16,
            fontWeight: "700",
            marginBottom: 10
        },

        description: {
            color: colors.muted,
            fontSize: 13,
            lineHeight: 22
        },

        footer: {
            color: colors.muted,
            fontSize: 11,
            textAlign: "center",
            marginTop: 10,
            marginBottom: 15
        }
    });
}