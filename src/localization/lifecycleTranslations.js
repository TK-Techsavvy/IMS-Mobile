const entries = {
    lifecycleRecoveryFailed: [
        "Unable to restore application services.",
        "Ayikwazi ukubuyisela izinsiza zohlelo.",
        "Ha e kgone ho kgutlisetsa ditshebeletso tsa app."
    ],

    lifecycleConfigurationError: [
        "Application recovery is not configured correctly.",
        "Ukubuyiselwa kohlelo akulungiselelwe kahle.",
        "Ho kgutlisetsa app ha ho a hlophiswa hantle."
    ],

    lifecycleRecovering: [
        "Restoring application services...",
        "Kubuyiselwa izinsiza zohlelo...",
        "Ho kgutlisetswa ditshebeletso tsa app..."
    ],

    lifecycleBackground: [
        "Application is in the background.",
        "Uhlelo lusebenza ngemuva.",
        "App e sebetsa ka morao."
    ],

    lifecycleActive: [
        "Application services are active.",
        "Izinsiza zohlelo ziyasebenza.",
        "Ditshebeletso tsa app di a sebetsa."
    ],

    lifecycleLastRecovery: [
        "Last application recovery",
        "Ukubuyiselwa kohlelo kokugcina",
        "Kgutlisetso ya ho qetela ya app"
    ],

    lifecycleRetry: [
        "Restore services",
        "Buyisela izinsiza",
        "Kgutlisetsa ditshebeletso"
    ]
};

export const lifecycleTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        lifecycleTranslations.en[key] =
            values[0];

        lifecycleTranslations.zu[key] =
            values[1];

        lifecycleTranslations.st[key] =
            values[2];
    }
);

export default lifecycleTranslations;