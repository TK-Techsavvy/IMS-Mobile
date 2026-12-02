// ==========================================
// SPACING
// ==========================================

export const SPACING = Object.freeze({
    none: 0,
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    section: 28,
    screen: 16
});

// ==========================================
// BORDER RADIUS
// ==========================================

export const RADIUS = Object.freeze({
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 999
});

// ==========================================
// TYPOGRAPHY
// ==========================================

export const FONT_SIZE = Object.freeze({
    caption: 12,
    small: 13,
    body: 14,
    bodyLarge: 16,
    subtitle: 18,
    title: 22,
    heading: 26,
    display: 32,
    metric: 30
});

export const FONT_WEIGHT = Object.freeze({
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extraBold: "800"
});

export const LINE_HEIGHT = Object.freeze({
    caption: 18,
    small: 20,
    body: 22,
    bodyLarge: 24,
    subtitle: 26,
    title: 30,
    heading: 34,
    display: 40
});

// ==========================================
// ICON SIZES
// ==========================================

export const ICON_SIZE = Object.freeze({
    xs: 14,
    sm: 18,
    md: 22,
    lg: 26,
    xl: 32,
    xxl: 40
});

// ==========================================
// COMPONENT DIMENSIONS
// ==========================================

export const COMPONENT_SIZE = Object.freeze({
    minimumTouchTarget: 48,
    buttonHeight: 50,
    inputHeight: 50,
    iconButton: 48,
    smallAvatar: 36,
    avatar: 44,
    largeAvatar: 64,
    cardPadding: 16,
    borderWidth: 1
});

// ==========================================
// RESPONSIVE BREAKPOINTS
// ==========================================

export const BREAKPOINTS = Object.freeze({
    compact: 360,
    standard: 400,
    large: 600,
    tablet: 768
});

// ==========================================
// SHADOW LEVELS
// ==========================================

export const SHADOW_LEVELS = Object.freeze({
    none: Object.freeze({
        shadowOpacity: 0,
        shadowRadius: 0,
        elevation: 0
    }),

    small: Object.freeze({
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 1
    }),

    medium: Object.freeze({
        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.09,
        shadowRadius: 8,
        elevation: 3
    }),

    large: Object.freeze({
        shadowOffset: {
            width: 0,
            height: 6
        },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 5
    })
});

// ==========================================
// ANIMATION DURATIONS
// ==========================================

export const MOTION = Object.freeze({
    fast: 120,
    normal: 200,
    slow: 300
});

// ==========================================
// STOCK THRESHOLDS
// ==========================================

export const STOCK_THRESHOLDS = Object.freeze({
    critical: 50,
    low: 100
});

// ==========================================
// COMPLETE DESIGN TOKENS
// ==========================================

export const DESIGN_TOKENS = Object.freeze({
    spacing: SPACING,
    radius: RADIUS,
    fontSize: FONT_SIZE,
    fontWeight: FONT_WEIGHT,
    lineHeight: LINE_HEIGHT,
    iconSize: ICON_SIZE,
    componentSize: COMPONENT_SIZE,
    breakpoints: BREAKPOINTS,
    shadows: SHADOW_LEVELS,
    motion: MOTION,
    stockThresholds: STOCK_THRESHOLDS
});

export default DESIGN_TOKENS;