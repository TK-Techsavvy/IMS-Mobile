
const entries = {

    secureStorage: [
        "Secure storage",
        "Isitoreji esivikelekile",
        "Polokelo e sireletsehileng"
    ],

    secureStorageDescription: [
        "Manage encrypted inventory stored on this device.",
        "Phatha impahla ebethelwe kule divayisi.",
        "Laola thepa e patilweng sesebedisweng sena."
    ],

    encryptedInventory: [
        "Encrypted inventory",
        "Impahla ebethelwe",
        "Thepa e patilweng"
    ],

    noStoredInventory: [
        "No downloaded inventory",
        "Ayikho impahla elandiwe",
        "Ha ho thepa e jarollotsweng"
    ],

    storedRecords: [
        "Stored records",
        "Amarekhodi agciniwe",
        "Direkoto tse bolokilweng"
    ],

    storageUsed: [
        "Storage used",
        "Isitoreji esisetshenzisiwe",
        "Polokelo e sebedisitsweng"
    ],

    storageInformation: [
        "Storage information",
        "Ulwazi lwesitoreji",
        "Tlhahisoleseding ya polokelo"
    ],

    encryptionAlgorithm: [
        "Encryption algorithm",
        "Indlela yokubethela",
        "Mokgwa wa ho pata data"
    ],

    encryptionKeyStorage: [
        "Encryption key storage",
        "Isitoreji sokhiye wokubethela",
        "Polokelo ya senotlolo"
    ],

    cacheExpiration: [
        "Cache expiration",
        "Ukuphelelwa kwesitoreji",
        "Ho fela ha polokelo"
    ],

    cacheValidity: [
        "Cache validity",
        "Isikhathi sokusebenza kwesitoreji",
        "Nako ya tshebetso ya polokelo"
    ],

    cacheTimeRemaining: [
        "Time remaining",
        "Isikhathi esisele",
        "Nako e setseng"
    ],

    cacheExpired: [
        "Downloaded inventory has expired.",
        "Impahla elandiwe isiphelelwe isikhathi.",
        "Thepa e jarollotsweng e feletswe ke nako."
    ],

    cacheValidityDuration: [
        "24 hours",
        "Amahora angu-24",
        "Dihora tse 24"
    ],

    storageSecurityPolicy: [
        "Security policy",
        "Inqubomgomo yokuphepha",
        "Leano la tshireletso"
    ],

    accountSpecificEncryption: [
        "Account-specific encryption",
        "Ukubethela kwe-akhawunti ngayinye",
        "Tshireletso ya akhaonto ka nngwe"
    ],

    accountSpecificEncryptionDescription: [
        "Each account uses a separate inventory encryption key.",
        "I-akhawunti ngayinye inokhiye wayo.",
        "Akhaonto ka nngwe e na le senotlolo sa yona."
    ],

    automaticLogoutCleanup: [
        "Automatic logout cleanup",
        "Ukuhlanza ngokuzenzakalelayo uma uphuma",
        "Ho hlwekisa ka boiketsetso ha o tswa"
    ],

    automaticLogoutCleanupDescription: [
        "Downloaded inventory and its key are removed when the session ends.",
        "Impahla elandiwe nokhiye kuyasuswa uma isikhathi sokungena siphela.",
        "Thepa e jarollotsweng le senotlolo di tloswa ha nako ya ho kena e fela."
    ],

    automaticCacheExpiration: [
        "Automatic cache expiration",
        "Ukuphelelwa kwesitoreji ngokuzenzakalelayo",
        "Ho fela ha polokelo ka boiketsetso"
    ],

    automaticCacheExpirationDescription: [
        "Downloaded records become unavailable after 24 hours.",
        "Amarekhodi alandiwe awatholakali ngemva kwamahora angu-24.",
        "Direkoto tse jarollotsweng ha di fumanehe ka mora dihora tse 24."
    ],

    offlineReadOnlyAccess: [
        "Read-only offline access",
        "Ukufunda kuphela ngaphandle kwenethiwekhi",
        "Ho bala feela ntle le marangrang"
    ],

    offlineReadOnlyAccessDescription: [
        "Offline inventory cannot modify backend records.",
        "Impahla engaxhunyiwe ayikwazi ukushintsha amarekhodi eseva.",
        "Thepa e kantle ho marangrang e ke ke ya fetola direkoto tsa seva."
    ],

    clearDownloadedInventory: [
        "Clear downloaded inventory",
        "Sula impahla elandiwe",
        "Hlakola thepa e jarollotsweng"
    ],

    clearSecureInventoryConfirm: [
        "Remove downloaded inventory and its encryption key from this device? Server records will not be affected.",
        "Susa impahla elandiwe nokhiye wayo kule divayisi?",
        "Tlosa thepa e jarollotsweng le senotlolo sa yona sesebedisweng sena?"
    ],

    secureInventoryCleared: [
        "Downloaded inventory and its encryption key have been removed.",
        "Impahla elandiwe nokhiye wayo kususiwe.",
        "Thepa e jarollotsweng le senotlolo sa yona di tlositswe."
    ],

    secureStorageLoadFailed: [
        "Unable to load secure storage information.",
        "Ulwazi lwesitoreji alukwazanga ukulayishwa.",
        "Tlhahisoleseding ya polokelo ha e a fumaneha."
    ],

    secureStorageCleanupFailed: [
        "Unable to complete secure storage cleanup.",
        "Ukuhlanzwa kwesitoreji akuphumelelanga.",
        "Ho hlwekisa polokelo ha ho a atleha."
    ],

    secureStorageBusy: [
        "Wait for synchronisation to finish before clearing inventory.",
        "Linda ukuvumelanisa kuqede ngaphambi kokusula impahla.",
        "Emela kamahanyo hore e fele pele o hlakola thepa."
    ],

    secureStorageAutomaticNotice: [
        "Automatic synchronisation may download inventory again. Disable it before clearing inventory if you do not want another automatic download.",
        "Ukuvumelanisa okuzenzakalelayo kungaphinda kulande impahla.",
        "Kamahanyo e iketsang e ka jarolla thepa hape."
    ],

    secureStorageSizeNotice: [
        "Storage usage measures the encrypted inventory payload, not the entire application.",
        "Usayizi wesitoreji ulinganisa impahla ebethelwe kuphela.",
        "Boholo ba polokelo bo lekanya thepa e patilweng feela."
    ],

    secureStorageUnavailableNotice: [
        "Download inventory while connected to the IMS backend to enable offline access.",
        "Landa impahla uma uxhumeke kuseva.",
        "Jarolla thepa ha o hoketswe ho seva."
    ]

};

export const storageTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {

        storageTranslations.en[key] =
            values[0];

        storageTranslations.zu[key] =
            values[1];

        storageTranslations.st[key] =
            values[2];

    }
);

export default storageTranslations;
