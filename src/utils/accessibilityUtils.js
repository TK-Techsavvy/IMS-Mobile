// ==========================================
// ACCESSIBILITY LABELS
// ==========================================

export function buildAccessibilityLabel(
    ...values
) {
    return values
        .filter(value =>
            value !== null &&
            value !== undefined &&
            String(value).trim() !== ""
        )
        .map(value => String(value).trim())
        .join(", ");
}

// ==========================================
// HEX COLOUR VALIDATION
// ==========================================

function normaliseHex(value) {
    if (typeof value !== "string") {
        return null;
    }

    const hex = value.trim().replace(/^#/, "");

    if (/^[0-9a-f]{3}$/i.test(hex)) {
        return hex
            .split("")
            .map(character => character.repeat(2))
            .join("");
    }

    if (/^[0-9a-f]{6}$/i.test(hex)) {
        return hex;
    }

    return null;
}

// ==========================================
// RELATIVE LUMINANCE
// ==========================================

export function getRelativeLuminance(color) {
    const hex = normaliseHex(color);

    if (!hex) {
        return null;
    }

    const channels = [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
    ].map(value => {
        const channel = value / 255;

        return channel <= 0.04045
            ? channel / 12.92
            : Math.pow(
                (channel + 0.055) / 1.055,
                2.4
            );
    });

    return (
        0.2126 * channels[0] +
        0.7152 * channels[1] +
        0.0722 * channels[2]
    );
}

// ==========================================
// CONTRAST RATIO
// ==========================================

export function getContrastRatio(
    foreground,
    background
) {
    const first =
        getRelativeLuminance(foreground);

    const second =
        getRelativeLuminance(background);

    if (first === null || second === null) {
        return null;
    }

    return (
        (Math.max(first, second) + 0.05) /
        (Math.min(first, second) + 0.05)
    );
}

// ==========================================
// CONTRAST VALIDATION
// ==========================================

export function checkTextContrast(
    foreground,
    background,
    largeText = false
) {
    const ratio = getContrastRatio(
        foreground,
        background
    );

    const minimum = largeText ? 3 : 4.5;

    return {
        ratio,

        minimum,

        valid: ratio !== null,

        passes:
            ratio !== null &&
            ratio >= minimum
    };
}

// ==========================================
// ACCESSIBLE FOREGROUND
// ==========================================

export function getAccessibleForeground(
    background,
    preferred = "#FFFFFF",
    minimum = 4.5
) {
    const preferredRatio = getContrastRatio(
        preferred,
        background
    );

    if (
        preferredRatio !== null &&
        preferredRatio >= minimum
    ) {
        return preferred;
    }

    const whiteRatio = getContrastRatio(
        "#FFFFFF",
        background
    );

    const blackRatio = getContrastRatio(
        "#000000",
        background
    );

    if (
        whiteRatio === null ||
        blackRatio === null
    ) {
        return preferred;
    }

    return whiteRatio >= blackRatio
        ? "#FFFFFF"
        : "#000000";
}