import React, {
    useCallback,
    useMemo
} from "react";

import {
    View,
    ScrollView,
    RefreshControl,
    StyleSheet
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useNetwork
} from "../context/NetworkContext";

import {
    useSync
} from "../context/SyncContext";

import useRefreshableData from "../hooks/useRefreshableData";

import FeedbackState from "./FeedbackState";
import InlineFeedback from "./InlineFeedback";

import {
    DetailsSkeleton
} from "./SkeletonLayouts";

import {
    ThemedScreen,
    ThemedHeader
} from "./ThemedUI";

export default function RecordDetailsScreen({
    navigation,
    title,
    recordId,
    loadRecord,
    validateRecord,
    errorKey,
    children
}) {
    const {
        colors,
        t
    } = usePreferences();

    const {
        isOffline,
        isServerUnavailable,
        refreshConnection
    } = useNetwork();

    const { syncVersion } = useSync();

    const validId =
        recordId !== null &&
        recordId !== undefined &&
        String(recordId).trim() !== "";

    const loader = useCallback(async () => {
        const result = await loadRecord(recordId);

        if (
            typeof validateRecord === "function" &&
            !validateRecord(result)
        ) {
            throw new Error("invalidRecordResponse");
        }

        return {
            recordId: String(recordId),
            result
        };
    }, [
        recordId,
        loadRecord,
        validateRecord
    ]);

    const {
        data,
        loading,
        refreshing,
        error,
        stale,
        refresh
    } = useRefreshableData({
        loader,
        enabled: validId,
        refreshVersion: `${recordId}:${syncVersion}`,
        requiresOnline: true
    });

    const record =
        data?.recordId === String(recordId)
            ? data.result
            : null;

    const styles = useMemo(
        () => createStyles(colors),
        [colors]
    );

    const handleRefresh = useCallback(async () => {
        try {
            await refreshConnection();
        } finally {
            await refresh();
        }
    }, [refreshConnection, refresh]);

    const restricted =
        error?.authenticationError ||
        error?.status === 401 ||
        error?.status === 403;

    const errorType =
        error?.status === 403
            ? "permission"
            : restricted
                ? "session"
                : isOffline
                    ? "offline"
                    : isServerUnavailable
                        ? "server"
                        : "error";

    const renderContent = () => {
        if (restricted) {
            return (
                <FeedbackState
                    type={errorType}
                    message={error?.message}
                />
            );
        }

        if (!validId || error?.status === 404) {
            return (
                <FeedbackState
                    type="empty"
                    message={t(errorKey)}
                    actionLabel={t("back")}
                    onAction={() => navigation.goBack()}
                />
            );
        }

        if (loading && !record) {
            return <DetailsSkeleton rows={7}/>;
        }

        if (!record) {
            return (
                <FeedbackState
                    type={errorType}
                    message={
                        error?.message ||
                        t(errorKey)
                    }
                    actionLabel={t("tryAgain")}
                    onAction={handleRefresh}
                    loading={refreshing}
                />
            );
        }

        return (
            <>
                {(stale || error) && (
                    <InlineFeedback
                        type="warning"
                        title={t("showingPreviousData")}
                        message={
                            error?.message ||
                            t("staleDataDescription")
                        }
                    />
                )}

                {typeof children === "function"
                    ? children(record)
                    : children}
            </>
        );
    };

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t(title)}
                navigation={navigation}
            />

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[colors.blue]}
                        tintColor={colors.blue}
                    />
                }
            >
                <View style={styles.content}>
                    {renderContent()}
                </View>
            </ScrollView>
        </ThemedScreen>
    );
}

function createStyles(colors) {
    return StyleSheet.create({
        scroll: {
            flexGrow: 1,
            padding: 16,
            paddingBottom: 32,
            backgroundColor: colors.background
        },

        content: {
            width: "100%",
            maxWidth: 960,
            alignSelf: "center",
            gap: 14
        }
    });
}