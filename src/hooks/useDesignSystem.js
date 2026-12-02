import {
    useMemo,
    useCallback
} from "react";

import {
    StyleSheet,
    useWindowDimensions
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    DESIGN_TOKENS,
    BREAKPOINTS,
    SHADOW_LEVELS
} from "../theme/designTokens";

// ==========================================
// DESIGN SYSTEM HOOK
// ==========================================

export default function useDesignSystem(
    createStyles = null
) {
    const preferences =
        usePreferences();

    const {
        colors,
        isDark
    } = preferences;

    const {
        width,
        height,
        fontScale
    } = useWindowDimensions();

    // ======================================
    // RESPONSIVE INFORMATION
    // ======================================

    const responsive = useMemo(
        () => {
            const isCompact =
                width < BREAKPOINTS.compact;

            const isTablet =
                width >= BREAKPOINTS.tablet;

            const largeText =
                fontScale >= 1.3;

            return {
                width,
                height,
                fontScale,

                isCompact,

                isTablet,

                isLargeScreen:
                    width >= BREAKPOINTS.large,

                isLandscape:
                    width > height,

                largeText,

                screenPadding:
                    isCompact
                        ? 12
                        : isTablet
                            ? 24
                            : 16,

                cardColumns:
                    largeText || isCompact
                        ? 1
                        : isTablet
                            ? 4
                            : 2,

                maxContentWidth:
                    isTablet ? 960 : width
            };
        },
        [
            width,
            height,
            fontScale
        ]
    );

    // ======================================
    // THEMED SHADOWS
    // ======================================

    const shadow = useCallback(
        (level = "small") => {
            const configuration =
                SHADOW_LEVELS[level] ||
                SHADOW_LEVELS.small;

            if (isDark) {
                return {
                    shadowColor: colors.shadow,
                    shadowOpacity: 0,
                    elevation: 0
                };
            }

            return {
                ...configuration,
                shadowColor: colors.shadow
            };
        },
        [
            colors.shadow,
            isDark
        ]
    );

    // ======================================
    // SEMANTIC STATUS COLOURS
    // ======================================

    const semantic = useMemo(
        () => ({
            success: {
                foreground: colors.green,
                background: colors.greenLight
            },

            warning: {
                foreground: colors.orange,
                background: colors.orangeLight
            },

            danger: {
                foreground: colors.red,
                background: colors.redLight
            },

            info: {
                foreground: colors.blue,
                background: colors.blueLight
            },

            neutral: {
                foreground: colors.muted,
                background: colors.grayLight
            }
        }),
        [colors]
    );

    // ======================================
    // DYNAMIC STYLES
    // ======================================

    const styles = useMemo(
        () => {
            if (
                typeof createStyles !== "function"
            ) {
                return null;
            }

            return StyleSheet.create(
                createStyles(
                    colors,
                    DESIGN_TOKENS,
                    responsive,
                    semantic
                )
            );
        },
        [
            createStyles,
            colors,
            responsive,
            semantic
        ]
    );

    // ======================================
    // PUBLIC DESIGN SYSTEM
    // ======================================

    return {
        ...preferences,

        tokens: DESIGN_TOKENS,

        responsive,

        semantic,

        shadow,

        styles
    };
}