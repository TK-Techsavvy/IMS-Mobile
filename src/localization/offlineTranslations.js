const entries = {
    offlineInventory: [
        "Offline inventory",
        "Uhlu lwemithi olungaxhunyiwe",
        "Lenane la meriana ntle le kgokelo"
    ],

    offlineMode: [
        "Offline mode",
        "Imodi engaxhunyiwe",
        "Mokgwa o se nang kgokelo"
    ],

    readOnly: [
        "Read only",
        "Ukufunda kuphela",
        "Ho bala feela"
    ],

    cachedInventory: [
        "Cached inventory",
        "Uhlu lwemithi olugciniwe",
        "Lenane la meriana le bolokilweng"
    ],

    liveInventory: [
        "Live inventory",
        "Uhlu lwemithi lwamanje",
        "Lenane la meriana la jwale"
    ],

    cachedRecords: [
        "Cached records",
        "Amarekhodi agciniwe",
        "Direkoto tse bolokilweng"
    ],

    lastDownloaded: [
        "Last downloaded",
        "Kugcine ukulandwa",
        "E jarollotswe la ho qetela"
    ],

    offlineInventoryNotice: [
        "Showing previously downloaded inventory. Stock quantities may have changed.",
        "Kuboniswa uhlu lwemithi olwalulandwe ngaphambilini. Amanani esitoko kungenzeka ashintshile.",
        "Ho bontshwa lenane la meriana le jarollotsweng pele. Bongata ba setoko bo ka be bo fetohile."
    ],

    offlineInventoryUnavailable: [
        "No usable cached inventory. Connect to the server and download inventory first.",
        "Alukho uhlu lwemithi olugciniwe olusebenzisekayo. Xhuma kuseva kuqala.",
        "Ha ho lenane le bolokilweng le ka sebediswang. Hokela ho seva pele."
    ],

    inventoryCacheSaveFailed: [
        "Live inventory loaded, but the offline copy could not be saved.",
        "Uhlu lwemithi lulandiwe kodwa ikhophi ayigcinwanga.",
        "Lenane la meriana le jarollotswe empa kopi ha e a bolokwa."
    ],

    downloadInventory: [
        "Download inventory",
        "Landa uhlu lwemithi",
        "Jarolla lenane la meriana"
    ],

    downloadingInventory: [
        "Downloading inventory",
        "Kulandwa uhlu lwemithi",
        "Ho jarollwa lenane la meriana"
    ],

    inventoryDownloaded: [
        "Inventory downloaded",
        "Uhlu lwemithi lulandiwe",
        "Lenane la meriana le jarollotswe"
    ],

    searchCachedMedicines: [
        "Search cached medicines",
        "Sesha imithi egciniwe",
        "Batla meriana e bolokilweng"
    ],

    clearOfflineInventory: [
        "Clear offline inventory",
        "Susa uhlu lwemithi olugciniwe",
        "Hlakola lenane le bolokilweng"
    ],

    clearOfflineInventoryConfirm: [
        "Remove the downloaded inventory from this device?",
        "Susa uhlu lwemithi olulandiwe kule divayisi?",
        "Tlosa lenane la meriana le jarollotsweng sesebedisweng sena?"
    ],

    offlineInventoryCleared: [
        "Offline inventory cleared",
        "Uhlu lwemithi olugciniwe lususiwe",
        "Lenane le bolokilweng le hlakotswe"
    ],

    cacheValidityNotice: [
        "Downloaded inventory is usable for up to 24 hours.",
        "Uhlu lwemithi olulandiwe lusebenza amahora angu-24.",
        "Lenane le jarollotsweng le sebetsa ho fihlela dihora tse 24."
    ],

    invalidInventoryResponse: [
        "Invalid inventory response",
        "Impendulo yohlu lwemithi ayivumelekile",
        "Karabo ya lenane la meriana ha e a nepahala"
    ],

    viewOfflineInventory: [
        "View offline inventory",
        "Buka uhlu lwemithi olugciniwe",
        "Sheba lenane le bolokilweng"
    ]
};

export const offlineTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        offlineTranslations.en[key] = values[0];
        offlineTranslations.zu[key] = values[1];
        offlineTranslations.st[key] = values[2];
    }
);

export default offlineTranslations;