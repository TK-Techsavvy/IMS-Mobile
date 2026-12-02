import {
    useState,
    useEffect,
    useCallback
} from "react";

import {
    AccessibilityInfo,
    useWindowDimensions
} from "react-native";

export default function useAccessibility() {
    const { fontScale } = useWindowDimensions();

    const [screenReaderEnabled, setScreenReaderEnabled] =
        useState(false);

    const [reduceMotionEnabled, setReduceMotionEnabled] =
        useState(true);

    const [ready, setReady] = useState(false);

    useEffect(() => {
        let mounted = true;

        let readerChanged = false;
        let motionChanged = false;

        const readerSubscription =
            AccessibilityInfo.addEventListener(
                "screenReaderChanged",
                enabled => {
                    readerChanged = true;

                    if (mounted) {
                        setScreenReaderEnabled(enabled);
                    }
                }
            );

        const motionSubscription =
            AccessibilityInfo.addEventListener(
                "reduceMotionChanged",
                enabled => {
                    motionChanged = true;

                    if (mounted) {
                        setReduceMotionEnabled(enabled);
                    }
                }
            );

        async function loadPreferences() {
            const results = await Promise.allSettled([
                AccessibilityInfo.isScreenReaderEnabled(),
                AccessibilityInfo.isReduceMotionEnabled()
            ]);

            if (!mounted) {
                return;
            }

            if (
                !readerChanged &&
                results[0].status === "fulfilled"
            ) {
                setScreenReaderEnabled(
                    results[0].value
                );
            }

            if (
                !motionChanged &&
                results[1].status === "fulfilled"
            ) {
                setReduceMotionEnabled(
                    results[1].value
                );
            }

            setReady(true);
        }

        loadPreferences();

        return () => {
            mounted = false;

            readerSubscription.remove();
            motionSubscription.remove();
        };
    }, []);

    const announce = useCallback(
        message => {
            if (
                screenReaderEnabled &&
                typeof message === "string" &&
                message.trim()
            ) {
                AccessibilityInfo
                    .announceForAccessibility(message);
            }
        },
        [screenReaderEnabled]
    );

    return {
        ready,

        screenReaderEnabled,

        reduceMotionEnabled,

        fontScale,

        largeText: fontScale >= 1.3,

        extraLargeText: fontScale >= 1.6,

        animationsEnabled:
            ready && !reduceMotionEnabled,

        minimumTouchTarget: 48,

        announce
    };
}