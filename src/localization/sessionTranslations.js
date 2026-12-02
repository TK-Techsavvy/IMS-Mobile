const entries = {
    restoringSession: [
        "Restoring your session...",
        "Kubuyiselwa iseshini yakho...",
        "Ho khutlisetsoa seshene ea hau..."
    ],

    sessionExpired: [
        "Session expired",
        "Iseshini isiphelelwe isikhathi",
        "Seshene e felile"
    ],

    sessionExpiredMessage: [
        "Your session has expired. Please sign in again.",
        "Iseshini yakho isiphelelwe isikhathi. Sicela ungene futhi.",
        "Seshene ea hau e felile. Ka kopo kena hape."
    ],

    sessionInvalid: [
        "Invalid session",
        "Iseshini ayivumelekile",
        "Seshene ha e sebetse"
    ],

    sessionInvalidMessage: [
        "Your session is no longer valid. Please sign in again.",
        "Iseshini yakho ayisavumelekile. Sicela ungene futhi.",
        "Seshene ea hau ha e sa sebetsa. Ka kopo kena hape."
    ],

    sessionRestoreFailed: [
        "Unable to restore your session.",
        "Ayikwazanga ukubuyisela iseshini yakho.",
        "Seshene ea hau ha e khone ho khutlisoa."
    ],

    sessionStorageError: [
        "Unable to access secure session storage.",
        "Ayikwazi ukufinyelela indawo yokugcina iseshini.",
        "Polokelo e sireletsehileng ea seshene ha e fumanehe."
    ],

    sessionCleanupFailed: [
        "Unable to completely remove saved credentials.",
        "Ayikwazanga ukususa yonke imininingwane yokungena.",
        "Lintlha tsohle tsa ho kena ha lia khona ho tlosoa."
    ],

    signingOut: [
        "Signing out...",
        "Kuyaphunywa...",
        "Ho tsoa..."
    ],

    sessionActive: [
        "Session active",
        "Iseshini iyasebenza",
        "Seshene ea sebetsa"
    ],

    sessionSecurity: [
        "Session security",
        "Ukuphepha kweseshini",
        "Tšireletso ea seshene"
    ],

    sessionExpiresAt: [
        "Session expires",
        "Iseshini iphela",
        "Seshene e fela"
    ],

    persistentLogin: [
        "Persistent login",
        "Ukungena okuqhubekayo",
        "Ho lula u kene"
    ],

    sessionProtected: [
        "Credentials stored securely",
        "Imininingwane igcinwe ngokuphepha",
        "Lintlha li bolokiloe ka polokeho"
    ],

    signInAgain: [
        "Please sign in again.",
        "Sicela ungene futhi.",
        "Ka kopo kena hape."
    ],

    checkingSession: [
        "Checking session...",
        "Kuhlolwa iseshini...",
        "Ho hlahlojoa seshene..."
    ],

    accessDenied: [
        "Access denied",
        "Ukufinyelela kunqatshiwe",
        "Phihlello e hanetsoe"
    ]
};

export const sessionTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        sessionTranslations.en[key] =
            values[0];

        sessionTranslations.zu[key] =
            values[1];

        sessionTranslations.st[key] =
            values[2];
    }
);

export default sessionTranslations;