import React from "react";

import {
    View,
    StyleSheet
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    getApiErrorPresentation
} from "../utils/apiErrorUtils";

import FeedbackState from "./FeedbackState";

import InlineFeedback from "./InlineFeedback";

import ProgressIndicator from "./ProgressIndicator";

import {
    ListSkeleton
} from "./SkeletonLayouts";

// ==========================================
// ERROR TYPE RESOLUTION
// ==========================================

function getFeedbackType(error) {
    const code = error?.code;

    const status = error?.status;

    if (
        code === "SESSION_EXPIRED" ||
        code === "SESSION_CHANGED" ||
        status === 401
    ) {
        return "session";
    }

    if (
        code === "ACCESS_DENIED" ||
        status === 403
    ) {
        return "permission";
    }

    if (code === "NETWORK_ERROR") {
        return "offline";
    }

    if (
        code === "SERVER_ERROR" ||
        Number(status) >= 500
    ) {
        return "server";
    }

    return "error";
}

// ==========================================
// DATA STATE COMPONENT
// ==========================================

export default function DataState({
    children,

    loading = false,

    refreshing = false,

    error = null,

    hasData = false,

    empty = false,

    searchActive = false,

    skeleton,

    emptyTitle,

    emptyMessage,

    onRetry,

    onClearFilters,

    style,

    testID
}) {
    const { t } = usePreferences();

    const presentation = error
        ? getApiErrorPresentation(error, t)
        : null;

    const cancelled =
        presentation?.cancelled === true;

    const authenticationError =
        presentation?.authenticationError === true;

    const permissionError =
        error?.status === 403 ||
        error?.code === "ACCESS_DENIED";

    const restricted =
        authenticationError ||
        permissionError;

    // ======================================
    // AUTHENTICATION OR PERMISSION FAILURE
    // ======================================

    if (restricted) {
        return (
            <FeedbackState
                type={
                    permissionError
                        ? "permission"
                        : "session"
                }

                message={presentation?.message}

                testID={testID}
            />
        );
    }

    // ======================================
    // INITIAL LOADING
    // ======================================

    if (loading && !hasData) {
        return (
            <View
                testID={testID}
                style={style}
            >
                {skeleton || (
                    <ListSkeleton count={5}/>
                )}
            </View>
        );
    }

    // ======================================
    // INITIAL REQUEST FAILURE
    // ======================================

    if (
        error &&
        !cancelled &&
        !hasData
    ) {
        return (
            <FeedbackState
                type={getFeedbackType(error)}

                message={presentation?.message}

                actionLabel={t("tryAgain")}

                onAction={
                    presentation?.showRetry
                        ? onRetry
                        : undefined
                }

                loading={refreshing}

                testID={testID}
            />
        );
    }

    // ======================================
    // EMPTY RECORDS
    // ======================================

    if (empty && !loading && !refreshing) {
        return (
            <FeedbackState
                type={
                    searchActive
                        ? "search"
                        : "empty"
                }

                title={emptyTitle}

                message={emptyMessage}

                actionLabel={
                    searchActive
                        ? t("clearFilters")
                        : t("refreshData")
                }

                onAction={
                    searchActive
                        ? onClearFilters
                        : onRetry
                }

                testID={testID}
            />
        );
    }

    // ======================================
    // EXISTING DATA
    // ======================================

    return (
        <View
            testID={testID}
            style={[
                styles.container,
                style
            ]}
        >
            {refreshing && (
                <ProgressIndicator
                    label={t("refreshingData")}
                />
            )}

            {error && !cancelled && hasData && (
                <InlineFeedback
                    type="warning"

                    title={t("showingPreviousData")}

                    message={presentation?.message}
                />
            )}

            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12
    }
});