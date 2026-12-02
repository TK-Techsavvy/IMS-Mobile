import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef
} from "react";

import { useColorScheme } from "react-native";

import * as SecureStore from "expo-secure-store";

import {
    LIGHT_COLORS,
    DARK_COLORS,
    getStockStatus,
    getStatusColors
} from "../theme/colors";

import {
    LANGUAGES,
    translations
} from "../localization/translations";

import commonTranslations
    from "../localization/commonTranslations";

import * as AccountDictionary
    from "../localization/accountTranslations";

import * as MedicineDictionary
    from "../localization/medicineTranslations";

import * as SupplierDictionary
    from "../localization/supplierTranslations";

import * as OperationsDictionary
    from "../localization/operationsTranslations";

import * as AnalyticsDictionary
    from "../localization/analyticsTranslations";

import {
    barcodeTranslations
} from "../localization/barcodeTranslations";

import {
    sessionTranslations
} from "../localization/sessionTranslations";

import {
    inactivityTranslations
} from "../localization/inactivityTranslations";

import {
    offlineTranslations
} from "../localization/offlineTranslations";

import {
    networkTranslations
} from "../localization/networkTranslations";

import syncTranslations from
    "../localization/syncTranslations";

import storageTranslations from
    "../localization/storageTranslations";

import inventoryOperationTranslations from
    "../localization/inventoryOperationTranslations";

import syncReliabilityTranslations from
    "../localization/syncReliabilityTranslations";

import apiErrorTranslations from
    "../localization/apiErrorTranslations";

import dataConsistencyTranslations from
    "../localization/dataConsistencyTranslations";

import lifecycleTranslations from
    "../localization/lifecycleTranslations";

import {
    accessibilityTranslations
} from "../localization/accessibilityTranslations";

import {
    feedbackTranslations
} from "../localization/feedbackTranslations";

import {
    SUPPORTED_DATE_FORMATS,
    isValidTimeZone,
    formatCalendarDate as formatCalendarValue,
    formatDisplayDate,
    formatDisplayTime,
    formatDisplayDateTime,
    formatDisplayNumber,
    formatDisplayCurrency,
    formatDisplayPercentage,
    getTodayDateKey,
    getHourInTimeZone
} from "../utils/formatters";

const PreferencesContext = createContext(null);

const STORAGE_KEY = "ims_app_preferences";

// ==========================================
// SUPPORTED DATE FORMATS
// ==========================================

export const DATE_FORMATS = SUPPORTED_DATE_FORMATS;

// ==========================================
// SUPPORTED TIME ZONES
// ==========================================

export const TIME_ZONES = [
    {
        value: "Africa/Johannesburg",
        label: "South Africa"
    },
    {
        value: "UTC",
        label: "Coordinated Universal Time"
    },
    {
        value: "Africa/Nairobi",
        label: "Nairobi"
    },
    {
        value: "Africa/Lagos",
        label: "Lagos"
    },
    {
        value: "Africa/Cairo",
        label: "Cairo"
    },
    {
        value: "Europe/London",
        label: "London"
    },
    {
        value: "Europe/Paris",
        label: "Paris"
    },
    {
        value: "Europe/Berlin",
        label: "Berlin"
    },
    {
        value: "America/New_York",
        label: "New York"
    },
    {
        value: "America/Chicago",
        label: "Chicago"
    },
    {
        value: "America/Los_Angeles",
        label: "Los Angeles"
    },
    {
        value: "Asia/Dubai",
        label: "Dubai"
    },
    {
        value: "Asia/Kolkata",
        label: "India"
    },
    {
        value: "Asia/Singapore",
        label: "Singapore"
    },
    {
        value: "Asia/Tokyo",
        label: "Tokyo"
    },
    {
        value: "Australia/Sydney",
        label: "Sydney"
    }
];

// ==========================================
// DEFAULT APPLICATION PREFERENCES
// ==========================================

export const DEFAULT_PREFERENCES = Object.freeze({
    language: "en",
    appearance: "light",
    dateFormat: "DD/MM/YYYY",
    timeZone: "Africa/Johannesburg"
});

const APPEARANCES = [
    "light",
    "dark",
    "system"
];

// ==========================================
// ADDITIONAL SHARED TRANSLATIONS
// ==========================================

const additionalEntries = {
    recordsFound: [
        "{count} records found",
        "Kutholwe amarekhodi angu-{count}",
        "Ho fumanoe lirekoto tse {count}"
    ],

    total: [
        "Total",
        "Isamba",
        "Kakaretso"
    ],

    last7Days: [
        "Last 7 Days",
        "Izinsuku eziyi-7 ezedlule",
        "Matsatsi a 7 a fetileng"
    ],

    last30Days: [
        "Last 30 Days",
        "Izinsuku ezingama-30 ezedlule",
        "Matsatsi a 30 a fetileng"
    ],

    last90Days: [
        "Last 90 Days",
        "Izinsuku ezingama-90 ezedlule",
        "Matsatsi a 90 a fetileng"
    ],

    customRange: [
        "Custom Range",
        "Isikhathi esikhethiwe",
        "Nako e khethiloeng"
    ],

    invalidDateRange: [
        "Please enter a valid date range.",
        "Sicela ufake isikhathi esivumelekile.",
        "Ka kopo kenya nako e nepahetseng."
    ],

    invalidRecordResponse: [
        "The server returned an invalid response.",
        "Iseva ibuyise impendulo engavumelekile.",
        "Seva e khutlisitse karabo e sa nepahalang."
    ],

    export: [
        "Export",
        "Khipha",
        "Romela"
    ],

    stockMovements: [
        "Stock Movements",
        "Ukuhamba kwesitoko",
        "Motsamao oa setoko"
    ],

    totalOrders: [
        "Total Orders",
        "Isamba sama-oda",
        "Kakaretso ea liodara"
    ],

    transactionType: [
        "Transaction Type",
        "Uhlobo lomsebenzi",
        "Mofuta oa ts'ebetso"
    ],

    transactionNumber: [
        "Transaction Number",
        "Inombolo yomsebenzi",
        "Nomoro ea ts'ebetso"
    ],

    goodMorning: [
        "Good morning",
        "Sawubona",
        "Lumela"
    ],

    goodAfternoon: [
        "Good afternoon",
        "Sawubona",
        "Lumela"
    ],

    goodEvening: [
        "Good evening",
        "Sawubona",
        "Lumela"
    ],

    lastUpdated: [
        "Last Updated",
        "Kugcine ukubuyekezwa",
        "E qetetse ho nchafatsoa"
    ],

    stockHealth: [
        "Stock Health",
        "Isimo sesitoko",
        "Boemo ba setoko"
    ],

    attentionRequired: [
        "Attention Required",
        "Kudingeka ukunakwa",
        "Ho hlokahala tlhokomelo"
    ],

    noLowStock: [
        "No low-stock medicines.",
        "Ayikho imithi enesitoko esiphansi.",
        "Ha ho meriana e nang le setoko se tlase."
    ],

    noAlerts: [
        "No active alerts.",
        "Azikho izexwayiso ezisebenzayo.",
        "Ha ho litemoso tse sebetsang."
    ],

    incompleteAlerts: [
        "Some inventory alerts could not be checked.",
        "Ezinye izexwayiso azikwazanga ukuhlolwa.",
        "Litemoso tse ling ha lia khona ho hlahlojoa."
    ],

    inventoryOverview: [
        "Inventory Overview",
        "Ukubuka konke kwesitoko",
        "Kakaretso ea setoko"
    ],

    inventoryMonitoring: [
        "Inventory Monitoring",
        "Ukuqapha isitoko",
        "Tlhokomelo ea setoko"
    ],

    quickActions: [
        "Quick Actions",
        "Izenzo ezisheshayo",
        "Liketso tse potlakileng"
    ],

    lowCritical: [
        "Low and Critical",
        "Esiphansi nesibucayi",
        "Se tlase le se mahlonoko"
    ],

    applicationPreferences: [
        "Application Preferences",
        "Izilungiselelo zohlelo",
        "Litlhophiso tsa sesebelisoa"
    ],

    resetPreferences: [
        "Reset Preferences",
        "Setha kabusha izilungiselelo",
        "Seta litlhophiso bocha"
    ],

    retrySave: [
        "Retry Saving",
        "Zama ukugcina futhi",
        "Leka ho boloka hape"
    ],

    saving: [
        "Saving...",
        "Iyagcina...",
        "E ea boloka..."
    ],

    preferencesStorageError: [
        "Preferences could not be saved.",
        "Izilungiselelo azikwazanga ukugcinwa.",
        "Litlhophiso ha lia khona ho bolokoa."
    ],

    preferencesLoadError: [
        "Saved preferences could not be loaded.",
        "Izilungiselelo azikwazanga ukulayishwa.",
        "Litlhophiso ha lia khona ho buloa."
    ],

    notAvailable: [
        "Not available",
        "Akutholakali",
        "Ha e fumanehe"
    ],

    reportSubtitle: [
        "Analytics, PDF and CSV reports",
        "Ukuhlaziya nemibiko ye-PDF ne-CSV",
        "Tlhahlobo le litlaleho tsa PDF le CSV"
    ],

    batches: [
        "Batches",
        "Amaqoqo",
        "Lihlopha"
    ],

    signOutConfirm: [
        "Are you sure you want to sign out?",
        "Uqinisekile ukuthi ufuna ukuphuma?",
        "Na u tiile hore u batla ho tsoa?"
    ],

    dashboardLoadError: [
        "Unable to load dashboard data.",
        "Ayikwazanga ukulayisha idatha.",
        "Ha e khone ho kenya lintlha."
    ]
};

const additionalTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(additionalEntries).forEach(
    ([key, values]) => {
        additionalTranslations.en[key] = values[0];
        additionalTranslations.zu[key] = values[1];
        additionalTranslations.st[key] = values[2];
    }
);

// ==========================================
// TRANSLATION DICTIONARY RESOLUTION
// ==========================================

function resolveDictionary(module, namedExport) {
    return (
        module[namedExport] ||
        module.default ||
        {}
    );
}

const accountTranslations = resolveDictionary(
    AccountDictionary,
    "accountTranslations"
);

const medicineTranslations = resolveDictionary(
    MedicineDictionary,
    "medicineTranslations"
);

const supplierTranslations = resolveDictionary(
    SupplierDictionary,
    "supplierTranslations"
);

const operationsTranslations = resolveDictionary(
    OperationsDictionary,
    "operationsTranslations"
);

const analyticsTranslations = resolveDictionary(
    AnalyticsDictionary,
    "analyticsTranslations"
);

const DICTIONARIES = [
    accessibilityTranslations,
    feedbackTranslations,
    lifecycleTranslations,
    dataConsistencyTranslations,
    apiErrorTranslations,
    syncReliabilityTranslations,
    inventoryOperationTranslations,
    storageTranslations,
    syncTranslations,
    offlineTranslations,
    networkTranslations,
    inactivityTranslations,
    sessionTranslations,
    dataConsistencyTranslations,
    apiErrorTranslations,
    syncReliabilityTranslations,
    inventoryOperationTranslations,
    storageTranslations,
    syncTranslations,
    offlineTranslations,
    networkTranslations,
    inactivityTranslations,
    sessionTranslations,
    apiErrorTranslations,
    syncReliabilityTranslations,
    inventoryOperationTranslations,
    storageTranslations,
    syncTranslations,
    offlineTranslations,
    networkTranslations,
    inactivityTranslations,
    sessionTranslations,
    syncReliabilityTranslations,
    inventoryOperationTranslations,
    storageTranslations,
    syncTranslations,
    offlineTranslations,
    networkTranslations,
    inactivityTranslations,
    sessionTranslations,
    inventoryOperationTranslations,
    storageTranslations,
    syncTranslations,
    offlineTranslations,
    networkTranslations,
    inactivityTranslations,
    sessionTranslations,
    storageTranslations,
    syncTranslations,
    networkTranslations,
    offlineTranslations,
    inactivityTranslations,
    sessionTranslations,
    barcodeTranslations,
    translations,
    commonTranslations,
    additionalTranslations,
    accountTranslations,
    medicineTranslations,
    supplierTranslations,
    operationsTranslations,
    analyticsTranslations
];

// ==========================================
// TRANSLATION ENGINE
// ==========================================

function findTranslation(language, key) {
    for (const dictionary of DICTIONARIES) {
        const value = dictionary?.[language]?.[key];

        if (
            typeof value === "string" &&
            value.trim()
        ) {
            return value;
        }
    }

    return null;
}

function interpolateTranslation(
    message,
    variables = {}
) {
    return message.replace(
        /\{([a-zA-Z0-9_]+)\}/g,
        (placeholder, name) => {
            const value = variables?.[name];

            return value == null
                ? placeholder
                : String(value);
        }
    );
}

function translate(
    language,
    key,
    variables = {}
) {
    if (key == null) return "";

    const translationKey = String(key);

    const message =
        findTranslation(
            language,
            translationKey
        ) ||
        findTranslation(
            "en",
            translationKey
        ) ||
        translationKey;

    return interpolateTranslation(
        message,
        variables
    );
}

// ==========================================
// PREFERENCE VALIDATION
// ==========================================

function validatePreferences(values = {}) {
    const source =
        values &&
        typeof values === "object"
            ? values
            : {};

    const language = LANGUAGES.some(
        item => item.value === source.language
    )
        ? source.language
        : DEFAULT_PREFERENCES.language;

    const appearance = APPEARANCES.includes(
        source.appearance
    )
        ? source.appearance
        : DEFAULT_PREFERENCES.appearance;

    const dateFormat = DATE_FORMATS.includes(
        source.dateFormat
    )
        ? source.dateFormat
        : DEFAULT_PREFERENCES.dateFormat;

    const supportedZone = TIME_ZONES.some(
        item => item.value === source.timeZone
    );

    const timeZone =
        supportedZone &&
        isValidTimeZone(source.timeZone)
            ? source.timeZone
            : DEFAULT_PREFERENCES.timeZone;

    return {
        language,
        appearance,
        dateFormat,
        timeZone
    };
}

// ==========================================
// GLOBAL PREFERENCES PROVIDER
// ==========================================

export function PreferencesProvider({
    children
}) {
    const systemTheme = useColorScheme();

    const [preferences, setPreferences] =
        useState(DEFAULT_PREFERENCES);

    const [ready, setReady] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [storageError, setStorageError] =
        useState("");

    const current = useRef(
        DEFAULT_PREFERENCES
    );

    const mounted = useRef(false);

    const readyRef = useRef(false);

    const writeQueue = useRef(
        Promise.resolve()
    );

    const writeVersion = useRef(0);

    // ======================================
    // RESTORE SAVED PREFERENCES
    // ======================================

    useEffect(() => {
        mounted.current = true;

        let active = true;

        async function restorePreferences() {
            try {
                const saved =
                    await SecureStore.getItemAsync(
                        STORAGE_KEY
                    );

                const restored =
                    validatePreferences(
                        saved
                            ? JSON.parse(saved)
                            : DEFAULT_PREFERENCES
                    );

                if (!active) return;

                current.current = restored;

                setPreferences(restored);
                setStorageError("");

            } catch (error) {
                if (!active) return;

                current.current = {
                    ...DEFAULT_PREFERENCES
                };

                setPreferences(
                    current.current
                );

                setStorageError(
                    translate(
                        "en",
                        "preferencesLoadError"
                    )
                );

                console.warn(
                    "Preferences restore failed:",
                    error.message
                );

            } finally {
                if (active) {
                    readyRef.current = true;
                    setReady(true);
                }
            }
        }

        restorePreferences();

        return () => {
            active = false;
            mounted.current = false;
        };
    }, []);

    // ======================================
    // PERSIST PREFERENCES
    // ======================================

    const persistPreferences = useCallback(
        next => {
            const version =
                ++writeVersion.current;

            if (mounted.current) {
                setSaving(true);
                setStorageError("");
            }

            const task = writeQueue.current
                .catch(() => {})
                .then(async () => {
                    await SecureStore.setItemAsync(
                        STORAGE_KEY,
                        JSON.stringify(next)
                    );
                });

            writeQueue.current = task;

            return task
                .then(() => {
                    if (
                        mounted.current &&
                        version === writeVersion.current
                    ) {
                        setStorageError("");
                    }

                    return next;
                })
                .catch(error => {
                    const message = translate(
                        current.current.language,
                        "preferencesStorageError"
                    );

                    if (
                        mounted.current &&
                        version === writeVersion.current
                    ) {
                        setStorageError(message);
                    }

                    console.warn(
                        "Preferences save failed:",
                        error.message
                    );

                    throw new Error(message);
                })
                .finally(() => {
                    if (
                        mounted.current &&
                        version === writeVersion.current
                    ) {
                        setSaving(false);
                    }
                });
        },
        []
    );

    // ======================================
    // UPDATE MULTIPLE PREFERENCES
    // ======================================

    const updatePreferences = useCallback(
        async changes => {
            if (!readyRef.current) {
                throw new Error(
                    "Application preferences are not ready."
                );
            }

            if (
                !changes ||
                typeof changes !== "object" ||
                Array.isArray(changes)
            ) {
                throw new Error(
                    "Invalid application preferences."
                );
            }

            const next = validatePreferences({
                ...current.current,
                ...changes
            });

            for (const key of Object.keys(changes)) {
                if (
                    !Object.prototype.hasOwnProperty.call(
                        DEFAULT_PREFERENCES,
                        key
                    )
                ) {
                    throw new Error(
                        `Unknown preference: ${key}`
                    );
                }

                if (next[key] !== changes[key]) {
                    throw new Error(
                        `Invalid preference value: ${key}`
                    );
                }
            }

            current.current = next;

            // Apply immediately throughout the app.
            setPreferences(next);

            // Persist changes in the correct order.
            return persistPreferences(next);
        },
        [persistPreferences]
    );

    // ======================================
    // UPDATE SINGLE PREFERENCE
    // ======================================

    const updatePreference = useCallback(
        (key, value) => {
            return updatePreferences({
                [key]: value
            });
        },
        [updatePreferences]
    );

    // ======================================
    // RESET APPLICATION PREFERENCES
    // ======================================

    const resetPreferences = useCallback(
        async () => {
            return updatePreferences({
                ...DEFAULT_PREFERENCES
            });
        },
        [updatePreferences]
    );

    // ======================================
    // RETRY FAILED STORAGE OPERATION
    // ======================================

    const retrySavePreferences = useCallback(
        async () => {
            return persistPreferences({
                ...current.current
            });
        },
        [persistPreferences]
    );

    // ======================================
    // RESOLVE APPLICATION APPEARANCE
    // ======================================

    const resolvedAppearance =
        preferences.appearance === "system"
            ? systemTheme === "dark"
                ? "dark"
                : "light"
            : preferences.appearance;

    const isDark =
        resolvedAppearance === "dark";

    const colors = isDark
        ? DARK_COLORS
        : LIGHT_COLORS;

    // ======================================
    // RESOLVE LANGUAGE AND LOCALE
    // ======================================

    const selectedLanguage = LANGUAGES.find(
        item =>
            item.value === preferences.language
    );

    const locale =
        selectedLanguage?.locale ||
        "en-ZA";

    // ======================================
    // GLOBAL TRANSLATION FUNCTION
    // ======================================

    const t = useCallback(
        (key, variables = {}) => {
            return translate(
                preferences.language,
                key,
                variables
            );
        },
        [preferences.language]
    );

    // ======================================
    // GLOBAL DATE FORMATTING
    // ======================================

    const formatDate = useCallback(
        value => {
            return formatDisplayDate(
                value,
                preferences.dateFormat,
                preferences.timeZone
            );
        },
        [
            preferences.dateFormat,
            preferences.timeZone
        ]
    );

    // Calendar dates must not shift when
    // changing the selected time zone.

    const formatCalendarDate = useCallback(
        value => {
            return formatCalendarValue(
                value,
                preferences.dateFormat
            );
        },
        [preferences.dateFormat]
    );

    // ======================================
    // GLOBAL TIME FORMATTING
    // ======================================

    const formatTime = useCallback(
        value => {
            return formatDisplayTime(
                value,
                preferences.timeZone,
                locale
            );
        },
        [
            preferences.timeZone,
            locale
        ]
    );

    // ======================================
    // GLOBAL DATE AND TIME FORMATTING
    // ======================================

    const formatDateTime = useCallback(
        value => {
            return formatDisplayDateTime(
                value,
                preferences.dateFormat,
                preferences.timeZone,
                locale
            );
        },
        [
            preferences.dateFormat,
            preferences.timeZone,
            locale
        ]
    );

    // ======================================
    // GLOBAL NUMBER FORMATTING
    // ======================================

    const formatNumber = useCallback(
        (value, options = {}) => {
            return formatDisplayNumber(
                value,
                locale,
                options
            );
        },
        [locale]
    );

    // ======================================
    // GLOBAL CURRENCY FORMATTING
    // ======================================

    const formatCurrency = useCallback(
        value => {
            return formatDisplayCurrency(
                value,
                locale
            );
        },
        [locale]
    );

    // ======================================
    // GLOBAL PERCENTAGE FORMATTING
    // ======================================

    const formatPercentage = useCallback(
        (value, decimals = 1) => {
            return formatDisplayPercentage(
                value,
                locale,
                decimals
            );
        },
        [locale]
    );

    // ======================================
    // CURRENT DATE IN SELECTED TIME ZONE
    // ======================================

    const getToday = useCallback(
        () => {
            return getTodayDateKey(
                preferences.timeZone
            );
        },
        [preferences.timeZone]
    );

    // ======================================
    // CURRENT HOUR IN SELECTED TIME ZONE
    // ======================================

    const getCurrentHour = useCallback(
        (value = new Date()) => {
            return getHourInTimeZone(
                value,
                preferences.timeZone
            );
        },
        [preferences.timeZone]
    );

    // ======================================
    // GLOBAL STOCK STATUS
    // ======================================

    const stockStatus = useCallback(
        quantity => {
            return getStockStatus(
                quantity,
                colors,
                t
            );
        },
        [colors, t]
    );

    // ======================================
    // GLOBAL STATUS COLORS
    // ======================================

    const statusColors = useCallback(
        type => {
            return getStatusColors(
                type,
                colors
            );
        },
        [colors]
    );

    // ======================================
    // GLOBAL CONTEXT VALUE
    // ======================================

    const contextValue = useMemo(
        () => ({
            preferences,

            ready,
            saving,
            storageError,

            colors,
            isDark,
            resolvedAppearance,
            systemTheme,

            locale,
            t,

            updatePreference,
            updatePreferences,
            resetPreferences,
            retrySavePreferences,

            formatDate,
            formatCalendarDate,
            formatTime,
            formatDateTime,
            formatNumber,
            formatCurrency,
            formatPercentage,

            getToday,
            getCurrentHour,

            stockStatus,
            statusColors
        }),
        [
            preferences,
            ready,
            saving,
            storageError,
            colors,
            isDark,
            resolvedAppearance,
            systemTheme,
            locale,
            t,
            updatePreference,
            updatePreferences,
            resetPreferences,
            retrySavePreferences,
            formatDate,
            formatCalendarDate,
            formatTime,
            formatDateTime,
            formatNumber,
            formatCurrency,
            formatPercentage,
            getToday,
            getCurrentHour,
            stockStatus,
            statusColors
        ]
    );

    return (
        <PreferencesContext.Provider
            value={contextValue}
        >
            {children}
        </PreferencesContext.Provider>
    );
}

// ==========================================
// GLOBAL PREFERENCES HOOK
// ==========================================

export function usePreferences() {
    const context = useContext(
        PreferencesContext
    );

    if (!context) {
        throw new Error(
            "usePreferences must be used inside PreferencesProvider."
        );
    }

    return context;
}

export default PreferencesContext;