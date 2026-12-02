import React, {
    createContext,
    useContext,
    useEffect,
    useRef
} from "react";

import {
    Animated,
    View,
    StyleSheet
} from "react-native";

import useDesignSystem from
    "../hooks/useDesignSystem";

import useAccessibility from
    "../hooks/useAccessibility";

const SkeletonContext = createContext(null);

// ==========================================
// SHARED SKELETON ANIMATION
// ==========================================

export function SkeletonGroup({
    children,
    label,
    style
}) {
    const {
        animationsEnabled
    } = useAccessibility();

    const opacity =
        useRef(new Animated.Value(1)).current;

    useEffect(() => {
        opacity.stopAnimation();

        if (!animationsEnabled) {
            opacity.setValue(1);
            return;
        }

        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.45,
                    duration: 750,
                    useNativeDriver: true,
                    isInteraction: false
                }),

                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 750,
                    useNativeDriver: true,
                    isInteraction: false
                })
            ])
        );

        animation.start();

        return () => {
            animation.stop();
            opacity.stopAnimation();
        };
    }, [
        opacity,
        animationsEnabled
    ]);

    return (
        <SkeletonContext.Provider value={opacity}>
            <View
                accessible={Boolean(label)}

                accessibilityLabel={label}

                accessibilityState={{
                    busy: true
                }}

                style={style}
            >
                {children}
            </View>
        </SkeletonContext.Provider>
    );
}

// ==========================================
// SKELETON PLACEHOLDER
// ==========================================

export default function Skeleton({
    width = "100%",

    height = 16,

    radius = 6,

    style
}) {
    const {
        colors,
        isDark
    } = useDesignSystem();

    const sharedOpacity =
        useContext(SkeletonContext);

    const backgroundColor = isDark
        ? colors.surfaceElevated
        : "#E2E8F0";

    return (
        <Animated.View
            accessible={false}

            importantForAccessibility="no"

            pointerEvents="none"

            style={[
                styles.placeholder,

                {
                    width,
                    height,
                    borderRadius: radius,
                    backgroundColor,

                    opacity:
                        sharedOpacity ?? 1
                },

                style
            ]}
        />
    );
}

const styles = StyleSheet.create({
    placeholder: {
        overflow: "hidden"
    }
});