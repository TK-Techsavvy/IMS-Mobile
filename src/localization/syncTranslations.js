
const entries = {

    dataSynchronisation: [
        "Data synchronisation",
        "Ukuvumelanisa idatha",
        "Kamahanyo ya data"
    ],

    syncStatus: [
        "Synchronisation status",
        "Isimo sokuvumelanisa",
        "Boemo ba kamahanyo"
    ],

    syncIdle: [
        "Ready to synchronise",
        "Kulungele ukuvumelanisa",
        "E loketse kamahanyo"
    ],

    syncSyncing: [
        "Synchronising...",
        "Kuyavunyelaniswa...",
        "E a amahanya..."
    ],

    syncSuccess: [
        "Up to date",
        "Kusesikhathini",
        "E nakong"
    ],

    syncPartial: [
        "Partially synchronised",
        "Kuvunyelaniswe ingxenye",
        "E amahantswe ka karolo"
    ],

    syncFailed: [
        "Synchronisation failed",
        "Ukuvumelanisa kuhlulekile",
        "Kamahanyo e hlolehile"
    ],

    syncOffline: [
        "Waiting for connection",
        "Kulindwe ukuxhumeka",
        "E emetse kgokahano"
    ],

    syncNow: [
        "Synchronise now",
        "Vumelanisa manje",
        "Amahanya hona jwale"
    ],

    lastSynced: [
        "Last synchronised",
        "Kugcine ukuvumelaniswa",
        "Kamahanyo ya ho qetela"
    ],

    automaticSync: [
        "Automatic synchronisation",
        "Ukuvumelanisa okuzenzakalelayo",
        "Kamahanyo e iketsang"
    ],

    syncedRecords: [
        "Synchronised records",
        "Amarekhodi avunyelanisiwe",
        "Direkoto tse amahantsweng"
    ],

    syncNever: [
        "Never synchronised",
        "Akukaze kuvunyelaniswe",
        "Ha e so amahanngwe"
    ],

    syncLiveDataUnavailable: [
        "Live inventory is unavailable.",
        "Idatha yamanje ayitholakali.",
        "Data ya jwale ha e fumanehe."
    ],

    syncNotificationFailed: [
        "Inventory updated, but notifications could not be refreshed.",
        "Impahla ibuyekeziwe kodwa izaziso azibuyekezwanga.",
        "Thepa e ntjhafaditswe empa ditsebiso ha di a ntjhafatswa."
    ],

    syncDescription: [
        "Keep downloaded inventory updated with the IMS backend.",
        "Gcina impahla ilandela idatha yeseva.",
        "Boloka thepa e dumellana le data ya seva."
    ],

    syncReadOnlyNotice: [
        "Synchronisation downloads inventory. It does not modify server records.",
        "Ukuvumelanisa kulanda impahla ngaphandle kokushintsha amarekhodi eseva.",
        "Kamahanyo e jarolla thepa ntle le ho fetola direkoto tsa seva."
    ],

    syncAutomaticNotice: [
        "Automatic synchronisation runs while the application is active and after reconnection.",
        "Ukuvumelanisa kusebenza uma uhlelo luvuliwe nangemva kokuxhumeka.",
        "Kamahanyo e sebetsa ha app e butsweng le ha kgokahano e kgutla."
    ],

    syncPersistentNotice: [
        "Your synchronisation preferences are saved securely for your account.",
        "Izilungiselelo zakho zigcinwa ngokuphephile ku-akhawunti yakho.",
        "Ditlhophiso tsa hao di bolokwa ka polokeho akhaonteng ya hao."
    ],

    syncPreferencesLoadFailed: [
        "Unable to restore synchronisation preferences.",
        "Izilungiselelo zokuvumelanisa azikwazanga ukubuyiselwa.",
        "Ditlhophiso tsa kamahanyo ha di kgone ho kgutliswa."
    ],

    syncPreferencesSaveFailed: [
        "Unable to save synchronisation preferences.",
        "Izilungiselelo zokuvumelanisa azikwazanga ukugcinwa.",
        "Ditlhophiso tsa kamahanyo ha di kgone ho bolokwa."
    ],

    syncPreferencesInvalid: [
        "Saved synchronisation preferences are invalid.",
        "Izilungiselelo ezigciniwe azivumelekile.",
        "Ditlhophiso tse bolokilweng ha di a nepahala."
    ],

    syncPreferences: [
        "Synchronisation preferences",
        "Izilungiselelo zokuvumelanisa",
        "Ditlhophiso tsa kamahanyo"
    ],

    syncHistory: [
        "Synchronisation history",
        "Umlando wokuvumelanisa",
        "Nalane ya kamahanyo"
    ],

    clearSyncHistory: [
        "Clear synchronisation history",
        "Sula umlando wokuvumelanisa",
        "Hlakola nalane ya kamahanyo"
    ],

    clearSyncHistoryConfirm: [
        "Clear the saved synchronisation timestamp and record count?",
        "Sula isikhathi nenani lamarekhodi okuvumelanisa?",
        "Hlakola nako le palo ya direkoto tsa kamahanyo?"
    ],

    syncHistoryCleared: [
        "Synchronisation history cleared.",
        "Umlando wokuvumelanisa usuliwe.",
        "Nalane ya kamahanyo e hlakotswe."
    ],

    resetSyncPreferences: [
        "Reset synchronisation preferences",
        "Setha kabusha izilungiselelo zokuvumelanisa",
        "Seta botjha ditlhophiso tsa kamahanyo"
    ],

    resetSyncPreferencesConfirm: [
        "Restore default synchronisation preferences and clear the saved history?",
        "Buyisela izilungiselelo zokuqala bese usula umlando?",
        "Kgutlisetsa ditlhophiso tsa pele mme o hlakole nalane?"
    ],

    syncPreferencesReset: [
        "Synchronisation preferences reset.",
        "Izilungiselelo zokuvumelanisa zisethwe kabusha.",
        "Ditlhophiso tsa kamahanyo di setilwe botjha."
    ],

    retryLoadPreferences: [
        "Retry loading preferences",
        "Zama ukulayisha izilungiselelo futhi",
        "Leka ho kenya ditlhophiso hape"
    ],

    syncHistoryNotice: [
        "The last synchronisation timestamp describes a previous download. It does not guarantee that an offline copy is still available.",
        "Isikhathi sokugcina sibonisa ukulanda kwangaphambilini. Asiqinisekisi ukuthi ikhophi isatholakala.",
        "Nako ya ho qetela e bontsha jarollo ya pele. Ha e tiise hore kopi e ntse e fumaneha."
    ]

};

export const syncTranslations = {

    en: {},

    zu: {},

    st: {}

};

Object.entries(entries).forEach(

    ([key, values]) => {

        syncTranslations.en[key] =
            values[0];

        syncTranslations.zu[key] =
            values[1];

        syncTranslations.st[key] =
            values[2];
    }

);

export default syncTranslations;
