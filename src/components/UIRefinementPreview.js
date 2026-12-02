import React, {
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import useDesignSystem from
    "../hooks/useDesignSystem";

import useAccessibility from
    "../hooks/useAccessibility";

import DesignCard from "./DesignCard";

import DesignSection from "./DesignSection";

import DesignButton from "./DesignButton";

import ResponsiveGrid from "./ResponsiveGrid";

import AccessibleInput from "./AccessibleInput";

import AccessibleSwitch from "./AccessibleSwitch";

import AccessibleIconButton from
    "./AccessibleIconButton";

import FeedbackState from "./FeedbackState";

import InlineFeedback from "./InlineFeedback";

import ProgressIndicator from
    "./ProgressIndicator";

import {
    ListSkeleton,
    DashboardSkeleton,
    DetailsSkeleton,
    ReportSkeleton
} from "./SkeletonLayouts";

import {
    checkTextContrast
} from "../utils/accessibilityUtils";

export default function UIRefinementPreview() {
    const {
        colors,
        responsive
    } = useDesignSystem();

    const accessibility =
        useAccessibility();

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [enabled, setEnabled] =
        useState(true);

    const [progress, setProgress] =
        useState(65);

    const [showError, setShowError] =
        useState(false);

    const [showMessage, setShowMessage] =
        useState(true);

    const [preview, setPreview] =
        useState("list");

    if (!__DEV__) {
        return null;
    }

    const contrast = checkTextContrast(
        colors.text,
        colors.surface
    );

    const renderSkeleton = () => {
        switch (preview) {
            case "dashboard":
                return <DashboardSkeleton/>;

            case "details":
                return <DetailsSkeleton rows={4}/>;

            case "report":
                return <ReportSkeleton/>;

            default:
                return (
                    <ListSkeleton
                        count={3}
                        showSearch={false}
                    />
                );
        }
    };

    return (
        <View style={styles.container}>

            {/* ACCESSIBILITY INFORMATION */}

            <DesignSection
                title="Accessibility preview"
                subtitle="Phase 13.2 development testing"
                icon="accessibility-outline"
            >
                <DesignCard>
                    <Text
                        style={[
                            styles.information,
                            {
                                color: colors.text
                            }
                        ]}
                    >
                        Screen reader: {
                            accessibility.screenReaderEnabled
                                ? "Enabled"
                                : "Disabled"
                        }

                        {"\n"}

                        Reduced motion: {
                            accessibility.reduceMotionEnabled
                                ? "Enabled"
                                : "Disabled"
                        }

                        {"\n"}

                        Font scale: {
                            accessibility.fontScale
                        }

                        {"\n"}

                        Screen width: {
                            responsive.width
                        } dp

                        {"\n"}

                        Text contrast: {
                            contrast.ratio?.toFixed(2)
                        }:1

                        {"\n"}

                        Contrast result: {
                            contrast.passes
                                ? "Pass"
                                : "Fail"
                        }
                    </Text>
                </DesignCard>

                {/* RESPONSIVE GRID */}

                <ResponsiveGrid columns={2}>
                    {[1, 2, 3, 4].map(number => (
                        <DesignCard
                            key={number}
                            title={`Card ${number}`}
                            icon="grid-outline"
                        >
                            <Text
                                style={{
                                    color: colors.muted
                                }}
                            >
                                Responsive layout
                            </Text>
                        </DesignCard>
                    ))}
                </ResponsiveGrid>

                {/* ACCESSIBLE INPUTS */}

                <DesignCard title="Form controls">
                    <View style={styles.container}>
                        <AccessibleInput
                            label="Email address"

                            value={email}

                            onChangeText={setEmail}

                            icon="mail-outline"

                            keyboardType="email-address"

                            placeholder="Enter email"

                            required

                            error={
                                showError &&
                                !email.trim()
                                    ? "Email is required."
                                    : null
                            }
                        />

                        <AccessibleInput
                            label="Password"

                            value={password}

                            onChangeText={setPassword}

                            icon="lock-closed-outline"

                            placeholder="Enter sample password"

                            secureTextEntry

                            required

                            error={
                                showError &&
                                !password
                                    ? "Password is required."
                                    : null
                            }
                        />

                        <AccessibleSwitch
                            title="Automatic updates"

                            description="Example accessible switch"

                            value={enabled}

                            onValueChange={setEnabled}
                        />

                        <DesignButton
                            title="Test validation"

                            onPress={() => {
                                setShowError(true);

                                if (
                                    email.trim() &&
                                    password
                                ) {
                                    accessibility.announce(
                                        "Validation successful."
                                    );
                                }
                            }}
                        />

                        <View style={styles.iconRow}>
                            <AccessibleIconButton
                                icon="arrow-back-outline"

                                label="Back button example"

                                onPress={() =>
                                    accessibility.announce(
                                        "Back button activated."
                                    )
                                }
                            />

                            <AccessibleIconButton
                                icon="notifications-outline"

                                label="Unread notifications"

                                badgeCount={5}

                                onPress={() =>
                                    accessibility.announce(
                                        "Five unread notifications."
                                    )
                                }
                            />

                            <AccessibleIconButton
                                icon="refresh-outline"

                                label="Refresh example"

                                onPress={() =>
                                    accessibility.announce(
                                        "Refresh activated."
                                    )
                                }
                            />
                        </View>
                    </View>
                </DesignCard>
            </DesignSection>

            {/* LOADING COMPONENTS */}

            <DesignSection
                title="Loading and feedback"
                subtitle="Phase 13.3 development testing"
                icon="hourglass-outline"
            >
                <DesignCard title="Skeleton layouts">
                    <View style={styles.container}>
                        {[
                            ["list", "List skeleton"],
                            ["dashboard", "Dashboard skeleton"],
                            ["details", "Details skeleton"],
                            ["report", "Report skeleton"]
                        ].map(([key, label]) => (
                            <DesignButton
                                key={key}

                                title={label}

                                variant={
                                    preview === key
                                        ? "primary"
                                        : "outline"
                                }

                                onPress={() =>
                                    setPreview(key)
                                }
                            />
                        ))}

                        {renderSkeleton()}
                    </View>
                </DesignCard>

                {/* PROGRESS */}

                <DesignCard title="Progress indicator">
                    <View style={styles.container}>
                        <ProgressIndicator
                            label="Sample progress"

                            value={progress}

                            description={
                                "Demonstration only"
                            }
                        />

                        <DesignButton
                            title="Increase progress"

                            disabled={progress >= 100}

                            onPress={() =>
                                setProgress(previous =>
                                    Math.min(
                                        100,
                                        previous + 10
                                    )
                                )
                            }
                        />

                        <DesignButton
                            title="Reset progress"

                            variant="outline"

                            onPress={() =>
                                setProgress(0)
                            }
                        />

                        <ProgressIndicator
                            label="Indeterminate loading"
                        />
                    </View>
                </DesignCard>

                {/* INLINE FEEDBACK */}

                {showMessage && (
                    <InlineFeedback
                        type="success"

                        title="Operation successful"

                        message={
                            "The feedback component is working."
                        }

                        onDismiss={() =>
                            setShowMessage(false)
                        }
                    />
                )}

                <InlineFeedback
                    type="warning"

                    title="Offline inventory"

                    message={
                        "Previously downloaded records may be outdated."
                    }
                />

                <InlineFeedback
                    type="danger"

                    title="Server unavailable"

                    message={
                        "This is a demonstration error."
                    }
                />

                {/* EMPTY AND ERROR STATES */}

                <DesignCard>
                    <FeedbackState
                        type="search"

                        compact

                        onAction={() => {
                            setEmail("");
                            setPassword("");
                            setShowError(false);
                        }}

                        actionLabel="Clear example fields"
                    />
                </DesignCard>

                <DesignCard>
                    <FeedbackState
                        type="offline"

                        compact

                        onAction={() =>
                            setShowMessage(true)
                        }
                    />
                </DesignCard>

                <DesignCard>
                    <FeedbackState
                        type="permission"
                        compact
                    />
                </DesignCard>
            </DesignSection>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 14
    },

    information: {
        fontSize: 14,
        lineHeight: 25
    },

    iconRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12
    }
});