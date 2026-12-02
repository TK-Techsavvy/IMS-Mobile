
const entries = {
    NETWORK_ERROR: [
        "Cannot connect to the IMS server.",
        "Ayikwazi ukuxhuma kuseva ye-IMS.",
        "Ha e kgone ho hokela seva ya IMS."
    ],

    REQUEST_TIMEOUT: [
        "The server took too long to respond.",
        "Iseva ithathe isikhathi eside ukuphendula.",
        "Seva e nkile nako e telele ho araba."
    ],

    REQUEST_CANCELLED: [
        "The request was cancelled.",
        "Isicelo sikhanseliwe.",
        "Kopo e hlakotswe."
    ],

    SESSION_EXPIRED: [
        "Your session has expired. Please sign in again.",
        "Iseshini yakho iphelelwe yisikhathi. Ngena futhi.",
        "Nako ya hao ya ho kena e fedile. Kena hape."
    ],

    SESSION_CHANGED: [
        "Your session has changed.",
        "Iseshini yakho ishintshile.",
        "Nako ya hao ya ho kena e fetohile."
    ],

    ACCESS_DENIED: [
        "You do not have permission to perform this action.",
        "Awunayo imvume yokwenza lokhu.",
        "Ha o na tumello ya ho etsa ketso ena."
    ],

    NOT_FOUND: [
        "The requested record was not found.",
        "Irekhodi eliceliwe alitholakalanga.",
        "Rekoto e kopilweng ha e a fumanwa."
    ],

    INVALID_RESPONSE: [
        "The server returned an invalid response.",
        "Iseva ibuyise impendulo engavumelekile.",
        "Seva e kgutlisitse karabo e sa nepahalang."
    ],

    INVALID_REQUEST: [
        "The request is invalid.",
        "Isicelo asivumelekile.",
        "Kopo ha e a nepahala."
    ],

    SERVER_ERROR: [
        "The server encountered a problem. Try again later.",
        "Iseva ihlangabezane nenkinga. Zama futhi kamuva.",
        "Seva e bile le bothata. Leka hape hamorao."
    ],

    RATE_LIMITED: [
        "Too many requests. Please wait before trying again.",
        "Izicelo ziningi kakhulu. Linda ngaphambi kokuzama futhi.",
        "Dikopo di ngata haholo. Ema pele o leka hape."
    ],

    VALIDATION_ERROR: [
        "Please check the submitted information.",
        "Hlola imininingwane oyifakile.",
        "Hlahloba tlhahisoleseding eo o e kentseng."
    ],

    CONFLICT: [
        "The request conflicts with existing information.",
        "Isicelo siphikisana nemininingwane ekhona.",
        "Kopo e thulana le tlhahisoleseding e teng."
    ],

    INCORRECT_PASSWORD: [
        "Current password is incorrect.",
        "Iphasiwedi yamanje ayilungile.",
        "Phasewete ya hajwale e fosahetse."
    ],

    LOGIN_FAILED: [
        "Unable to sign in. Check your credentials.",
        "Ayikwazi ukungena. Hlola imininingwane yakho.",
        "Ha o kgone ho kena. Hlahloba dintlha tsa hao."
    ],

    SESSION_STORAGE_FAILED: [
        "Unable to securely access or save your session.",
        "Ayikwazi ukugcina noma ukufinyelela iseshini ngokuphepha.",
        "Ha e kgone ho boloka kapa ho fihlella nako ya ho kena ka polokeho."
    ],

    INVALID_MEDICINE_RESPONSE: [
        "Invalid medicine inventory response.",
        "Impendulo yempahla yemithi ayivumelekile.",
        "Karabo ya lenane la meriana ha e a nepahala."
    ],

    REPORT_GENERATION_FAILED: [
        "Unable to generate the report.",
        "Ayikwazi ukukhiqiza umbiko.",
        "Ha e kgone ho hlahisa tlaleho."
    ],

    INVALID_LOGIN_INPUT: [
        "Email and password are required.",
        "I-imeyili nephasiwedi kuyadingeka.",
        "Imeile le phasewete di a hlokahala."
    ],

    INVALID_LOGIN_RESPONSE: [
        "Invalid login response.",
        "Impendulo yokungena ayivumelekile.",
        "Karabo ya ho kena ha e a nepahala."
    ],

    API_ERROR: [
        "Unable to complete the request.",
        "Ayikwazi ukuqedela isicelo.",
        "Ha e kgone ho phethela kopo."
    ],

    apiRetry: [
        "Try again",
        "Zama futhi",
        "Leka hape"
    ],

    apiCheckConnection: [
        "Check your connection",
        "Hlola ukuxhumana kwakho",
        "Hlahloba kgokahano ya hao"
    ]
};

export const apiErrorTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        apiErrorTranslations.en[key] =
            values[0];

        apiErrorTranslations.zu[key] =
            values[1];

        apiErrorTranslations.st[key] =
            values[2];
    }
);

export default apiErrorTranslations;
