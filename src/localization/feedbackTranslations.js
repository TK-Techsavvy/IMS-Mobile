const entries = {
    loadingRecords: [
        "Loading records...",
        "Kulayishwa amarekhodi...",
        "Ho kenngwa direkoto..."
    ],

    loadingDashboard: [
        "Loading dashboard...",
        "Kulayishwa ideshibhodi...",
        "Ho kenngwa dashboard..."
    ],

    loadingDetails: [
        "Loading details...",
        "Kulayishwa imininingwane...",
        "Ho kenngwa dintlha..."
    ],

    loadingReport: [
        "Loading report...",
        "Kulayishwa umbiko...",
        "Ho kenngwa tlaleho..."
    ],

    noRecordsAvailable: [
        "No records available",
        "Awekho amarekhodi",
        "Ha ho direkoto"
    ],

    noRecordsDescription: [
        "There are no records to display.",
        "Awekho amarekhodi azoboniswa.",
        "Ha ho direkoto tse ka bontshwang."
    ],

    noSearchResults: [
        "No results found",
        "Ayikho imiphumela",
        "Ha ho diphetho"
    ],

    adjustSearchFilters: [
        "Try adjusting your search or filters.",
        "Zama ukushintsha ukusesha noma izihlungi.",
        "Leka ho fetola patlo kapa disefe."
    ],

    operationFailed: [
        "Operation failed",
        "Umsebenzi uhlulekile",
        "Tshebetso e hlolehile"
    ],

    operationFailedDescription: [
        "Something went wrong. Please try again.",
        "Kube nenkinga. Sicela uzame futhi.",
        "Ho bile le bothata. Leka hape."
    ],

    connectionUnavailable: [
        "Connection unavailable",
        "Ukuxhumeka akutholakali",
        "Khokahano ha e fumanehe"
    ],

    checkConnectionDescription: [
        "Check your network connection and try again.",
        "Hlola ukuxhumeka kwenethiwekhi bese uzama futhi.",
        "Hlahloba kgokahano ya netweke mme o leke hape."
    ],

    serverUnavailableDescription: [
        "The inventory server is currently unavailable.",
        "Iseva yempahla ayitholakali okwamanje.",
        "Seva ya thepa ha e fumanehe hajwale."
    ],

    accessRestricted: [
        "Access restricted",
        "Ukufinyelela kukhawulelwe",
        "Phihlello e thibetswe"
    ],

    accessRestrictedDescription: [
        "Your account does not have permission to access this information.",
        "I-akhawunti yakho ayinayo imvume yokufinyelela lolu lwazi.",
        "Akhaonto ya hao ha e na tumello ya ho fumana tlhahisoleseding ena."
    ],

    sessionExpiredDescription: [
        "Sign in again to continue.",
        "Ngena ngemvume futhi ukuze uqhubeke.",
        "Kena hape ho tswela pele."
    ],

    operationSuccessful: [
        "Operation successful",
        "Umsebenzi uphumelele",
        "Tshebetso e atlehile"
    ],

    operationSuccessfulDescription: [
        "The operation completed successfully.",
        "Umsebenzi uqedwe ngempumelelo.",
        "Tshebetso e phethilwe ka katleho."
    ],

    tryAgain: [
        "Try again",
        "Zama futhi",
        "Leka hape"
    ],

    dismissMessage: [
        "Dismiss message",
        "Vala umlayezo",
        "Kwala molaetsa"
    ],

    processing: [
        "Processing...",
        "Kuyacutshungulwa...",
        "Ho sebetswa..."
    ],

    clearFilters: [
        "Clear filters",
        "Sula izihlungi",
        "Hlakola disefe"
    ],

    refreshData: [
        "Refresh data",
        "Vuselela idatha",
        "Ntjhafatsa data"
    ],

    refreshingData: [
        "Refreshing data...",
        "Kuvuselelwa idatha...",
        "Data e a ntjhafatswa..."
    ],

    showingPreviousData: [
        "Showing previously loaded data",
        "Kuboniswa idatha elayishwe ngaphambilini",
        "Ho bontshwa data e kentsweng pele"
    ]
};

export const feedbackTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        feedbackTranslations.en[key] =
            values[0];

        feedbackTranslations.zu[key] =
            values[1];

        feedbackTranslations.st[key] =
            values[2];
    }
);

export default feedbackTranslations;