
const entries = {
    staleDataTitle: [
        "Showing previously loaded data",
        "Kuboniswa imininingwane elayishwe ngaphambilini",
        "Ho bontshwa dintlha tse laetsweng pejana"
    ],

    staleDataDescription: [
        "This information may no longer be current.",
        "Le mininingwane kungenzeka ingasabi eyamanje.",
        "Tlhahisoleseding ena e ka nna ya se hlole e le ya moraorao."
    ],

    refreshingData: [
        "Refreshing information...",
        "Kubuyekezwa imininingwane...",
        "Ho ntjhafatswa tlhahisoleseding..."
    ],

    dataRefreshFailed: [
        "Unable to refresh information",
        "Ayikwazi ukubuyekeza imininingwane",
        "Ha e kgone ho ntjhafatsa tlhahisoleseding"
    ],

    medicineRecordRemoved: [
        "This medicine is no longer available.",
        "Lo muthi awusatholakali.",
        "Moriana ona ha o sa fumaneha."
    ],

    inventoryCacheRemoved: [
        "Downloaded inventory has been removed.",
        "Impahla elandiwe isusiwe.",
        "Thepa e jarollotsweng e tlositswe."
    ],

    inventoryCacheExpired: [
        "Downloaded inventory has expired.",
        "Impahla elandiwe iphelelwe yisikhathi.",
        "Nako ya thepa e jarollotsweng e fedile."
    ],

    liveDataRequired: [
        "Connect to the IMS server to view current information.",
        "Xhuma kuseva ye-IMS ukuze ubone imininingwane yamanje.",
        "Hokela seva ya IMS ho bona tlhahisoleseding ya hajwale."
    ]
};

export const dataConsistencyTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        dataConsistencyTranslations.en[key] =
            values[0];

        dataConsistencyTranslations.zu[key] =
            values[1];

        dataConsistencyTranslations.st[key] =
            values[2];
    }
);

export default dataConsistencyTranslations;
