const entries = {
    sessionTimeout: [
        "Session timeout",
        "Isikhathi sokuphela kweseshini",
        "Nako ea ho fela ha seshene"
    ],

    sessionTimeoutDescription: [
        "Automatically sign out after inactivity.",
        "Phuma ngokuzenzakalela uma ungasebenzisi uhlelo.",
        "Tsoa ka boiketsetso ha u sa sebelise sesebelisoa."
    ],

    timeoutMinutes: [
        "{count} minutes",
        "Imizuzu engu-{count}",
        "Metsotso e {count}"
    ],

    inactivityTimeout: [
        "Inactivity timeout",
        "Isikhathi sokungasebenzi",
        "Nako ea ho se sebetse"
    ],

    inactivityWarning: [
        "Session expiring",
        "Iseshini isiphela",
        "Seshene e haufi le ho fela"
    ],

    inactivityWarningMessage: [
        "You will be signed out due to inactivity.",
        "Uzophuma ngenxa yokungasebenzisi uhlelo.",
        "U tla ntšoa ka lebaka la ho se sebetse."
    ],

    inactivitySignedOut: [
        "Signed out due to inactivity",
        "Uphumile ngenxa yokungasebenzi",
        "U tsoile ka lebaka la ho se sebetse"
    ],

    inactivitySignedOutMessage: [
        "Please sign in again to continue.",
        "Sicela ungene futhi ukuze uqhubeke.",
        "Ka kopo kena hape ho tsoela pele."
    ],

    continueSession: [
        "Continue session",
        "Qhubeka neseshini",
        "Tsoela pele ka seshene"
    ],

    signOutNow: [
        "Sign out now",
        "Phuma manje",
        "Tsoa hona joale"
    ],

    timeoutSaved: [
        "Session timeout saved.",
        "Isikhathi seseshini sigciniwe.",
        "Nako ea seshene e bolokiloe."
    ],

    timeoutSaveFailed: [
        "Unable to save session timeout.",
        "Ayikwazanga ukugcina isikhathi seseshini.",
        "Nako ea seshene ha e khone ho bolokoa."
    ],

    lastActivity: [
        "Last activity",
        "Umsebenzi wokugcina",
        "Ketso ea ho qetela"
    ],

    inactivityProtection: [
        "Automatic inactivity protection",
        "Ukuvikelwa kokungasebenzi",
        "Tšireletso ea ho se sebetse"
    ],

    timeoutLocalNotice: [
        "This setting applies to this account on this device.",
        "Lesi silungiselelo sisebenza kule akhawunti kule divayisi.",
        "Peakanyo ena e sebetsa akhaonteng ena sesebelisoeng sena."
    ]
};

export const inactivityTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        inactivityTranslations.en[key] = values[0];
        inactivityTranslations.zu[key] = values[1];
        inactivityTranslations.st[key] = values[2];
    }
);

export default inactivityTranslations;