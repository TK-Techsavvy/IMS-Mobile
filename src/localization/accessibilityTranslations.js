const entries = {
    requiredField: [
        "Required field",
        "Inkambu edingekayo",
        "Lebala le hlokahalang"
    ],

    showPassword: [
        "Show password",
        "Bonisa iphasiwedi",
        "Bontsha phasewete"
    ],

    hidePassword: [
        "Hide password",
        "Fihla iphasiwedi",
        "Pata phasewete"
    ],

    accessibility: [
        "Accessibility",
        "Ukufinyeleleka",
        "Phihlello"
    ],

    screenReader: [
        "Screen reader",
        "Isifundi sesikrini",
        "Sebadi sa skrine"
    ],

    reduceMotion: [
        "Reduce motion",
        "Nciphisa ukunyakaza",
        "Fokotsa motsamao"
    ],

    largeText: [
        "Large text",
        "Umbhalo omkhulu",
        "Mongolo o moholo"
    ],

    requiredInput: [
        "This field is required.",
        "Le nkambu iyadingeka.",
        "Lebala lena lea hlokahala."
    ],

    accessibilityPreview: [
        "Accessibility preview",
        "Ukubuka ukufinyeleleka",
        "Ponelopele ya phihlello"
    ]
};

export const accessibilityTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        accessibilityTranslations.en[key] =
            values[0];

        accessibilityTranslations.zu[key] =
            values[1];

        accessibilityTranslations.st[key] =
            values[2];
    }
);

export default accessibilityTranslations;