import React from "react";

import {
    View,
    ScrollView,
    KeyboardAvoidingView,
    RefreshControl,
    Platform,
    StyleSheet
} from "react-native";

import {
    SafeAreaView
} from "react-native-safe-area-context";

import useDesignSystem from
    "../hooks/useDesignSystem";

export default function ResponsiveScreen({
    children,
    header,
    footer,

    scroll = true,

    padded = true,

    refreshing = false,

    onRefresh,

    keyboardAvoiding = false,

    keyboardVerticalOffset = 0,

    maxContentWidth = 960,

    edges = ["top", "bottom", "left", "right"],

    style,

    contentStyle,

    testID
}) {
    const {
        colors,
        responsive
    } = useDesignSystem();

    const content = (
        <View
            style={[
                styles.content,
                {
                    maxWidth: maxContentWidth,

                    paddingHorizontal: padded
                        ? responsive.screenPadding
                        : 0,

                    paddingVertical: padded
                        ? 16
                        : 0
                },

                !scroll && styles.fill,

                contentStyle
            ]}
        >
            {children}
        </View>
    );

    const body = scroll ? (
        <ScrollView
            style={styles.fill}

            contentContainerStyle={
                styles.scrollContent
            }

            keyboardShouldPersistTaps="handled"

            showsVerticalScrollIndicator={false}

            refreshControl={
                typeof onRefresh === "function"
                    ? (
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[colors.blue]}
                            tintColor={colors.blue}
                        />
                    )
                    : undefined
            }
        >
            {content}
        </ScrollView>
    ) : (
        <View style={styles.fill}>
            {content}
        </View>
    );

    return (
        <SafeAreaView
            testID={testID}

            edges={edges}

            style={[
                styles.screen,
                {
                    backgroundColor:
                        colors.background
                },
                style
            ]}
        >
            {header}

            {keyboardAvoiding ? (
                <KeyboardAvoidingView
                    style={styles.fill}

                    behavior={
                        Platform.OS === "ios"
                            ? "padding"
                            : "height"
                    }

                    keyboardVerticalOffset={
                        keyboardVerticalOffset
                    }
                >
                    {body}
                </KeyboardAvoidingView>
            ) : body}

            {footer}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1
    },

    fill: {
        flex: 1
    },

    scrollContent: {
        flexGrow: 1
    },

    content: {
        width: "100%",
        alignSelf: "center",
        minWidth: 0
    }
});