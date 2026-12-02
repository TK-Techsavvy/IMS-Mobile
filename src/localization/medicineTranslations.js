
const entries = {
    inventoryManagement: [
        "Inventory Management",
        "Ukuphathwa kwesitoko",
        "Taolo ea setoko"
    ],

    searchMedicines: [
        "Search medicines, barcode or SKU...",
        "Sesha imithi, ibhakhodi noma i-SKU...",
        "Batla meriana, barcode kapa SKU..."
    ],

    allCategories: [
        "All Categories",
        "Zonke izigaba",
        "Lihlopha tsohle"
    ],

    uncategorised: [
        "Uncategorised",
        "Akukho sigaba",
        "Ha e na sehlopha"
    ],

    availableStock: [
        "Available Stock",
        "Isitoko esikhona",
        "Setoko se fumanehang"
    ],

    stockOverview: [
        "Stock Overview",
        "Ukubuka isitoko",
        "Kakaretso ea setoko"
    ],

    generalInformation: [
        "General Information",
        "Imininingwane ejwayelekile",
        "Lintlha tse akaretsang"
    ],

    batchInformation: [
        "Batch Information",
        "Imininingwane yeqoqo",
        "Lintlha tsa sehlopha"
    ],

    supplierInformation: [
        "Supplier Information",
        "Imininingwane yomhlinzeki",
        "Lintlha tsa mofani"
    ],

    medicineId: [
        "Medicine ID",
        "Inombolo yomuthi",
        "Nomoro ea moriana"
    ],

    batchId: [
        "Batch ID",
        "Inombolo yeqoqo",
        "Nomoro ea sehlopha"
    ],

    quantityReceived: [
        "Quantity Received",
        "Inani elamukelwe",
        "Bongata bo amohetsoeng"
    ],

    quantityRemaining: [
        "Quantity Remaining",
        "Inani elisele",
        "Bongata bo setseng"
    ],

    storageLocation: [
        "Storage Location",
        "Indawo yokugcina",
        "Sebaka sa polokelo"
    ],

    expiryStatus: [
        "Expiry Status",
        "Isimo sokuphelelwa yisikhathi",
        "Boemo ba ho felloa ke nako"
    ],

    noExpiryInformation: [
        "No expiry information",
        "Ayikho imininingwane yokuphelelwa yisikhathi",
        "Ha ho lintlha tsa ho felloa ke nako"
    ],

    invalidExpiryDate: [
        "Invalid expiry date",
        "Usuku lokuphelelwa yisikhathi aluvumelekile",
        "Letsatsi la ho felloa ke nako ha lea nepahala"
    ],

    expiresToday: [
        "Expires today",
        "Iphelelwa yisikhathi namuhla",
        "E felloa ke nako kajeno"
    ],

    expiresWithin30Days: [
        "Expiring within 30 days",
        "Iphelelwa yisikhathi ezinsukwini ezingama-30",
        "E felloa ke nako matsatsing a 30"
    ],

    withinExpiryDate: [
        "Within expiry date",
        "Ayikaphelelwa yisikhathi",
        "Ha e so felloe ke nako"
    ],

    daysRemaining: [
        "{days} days remaining",
        "Kusele izinsuku eziyi-{days}",
        "Ho setse matsatsi a {days}"
    ],

    daysExpired: [
        "Expired {days} days ago",
        "Iphelelwe yisikhathi ezinsukwini eziyi-{days} ezedlule",
        "E felletsoe ke nako matsatsi a {days} a fetileng"
    ],

    medicineUnavailable: [
        "Medicine information unavailable.",
        "Imininingwane yomuthi ayitholakali.",
        "Lintlha tsa moriana ha li fumanehe."
    ],

    medicineLoadFailed: [
        "Unable to load medicines.",
        "Ayikwazi ukulayisha imithi.",
        "Ha e khone ho kenya meriana."
    ],

    invalidMedicineResponse: [
        "Invalid medicine response.",
        "Impendulo yemininingwane yemithi ayivumelekile.",
        "Karabo ea lintlha tsa meriana ha ea nepahala."
    ],

    noMedicines: [
        "No medicines found",
        "Ayikho imithi etholakele",
        "Ha ho meriana e fumanoeng"
    ],

    noMedicinesDescription: [
        "Try changing your search or filters.",
        "Zama ukushintsha ukusesha noma izihlungi.",
        "Leka ho fetola patlo kapa disefe."
    ],

    clearFilters: [
        "Clear Filters",
        "Sula izihlungi",
        "Hlakola disefe"
    ],

    medicineResults: [
        "{count} medicines found",
        "Kutholakale imithi eyi-{count}",
        "Ho fumanoe meriana e {count}"
    ],

    selectedBatch: [
        "Selected Batch",
        "Iqoqo elikhethiwe",
        "Sehlopha se khethiloeng"
    ],

    selectedBatchNotice: [
        "Available stock represents the medicine's total inventory. Batch information refers only to the selected batch.",
        "Isitoko esikhona simelela yonke imithi yalolu hlobo. Imininingwane yeqoqo ibhekisela eqoqweni elikhethiwe kuphela.",
        "Setoko se fumanehang se emela kakaretso ea moriana. Lintlha tsa sehlopha li bua feela ka sehlopha se khethiloeng."
    ],

    stockThresholds: [
        "Stock Thresholds",
        "Imikhawulo yesitoko",
        "Meeli ea setoko"
    ],

    readOnlyMedicine: [
        "Medicine information is read-only in the mobile companion.",
        "Imininingwane yomuthi ingafundwa kuphela kulolu hlelo.",
        "Lintlha tsa moriana li ka baloa feela sesebelisoeng sena."
    ],

    lastUpdated: [
        "Last Updated",
        "Kugcine ukubuyekezwa",
        "E qetetse ho ntlafatsoa"
    ]
};

export const medicineTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        medicineTranslations.en[key] = values[0];
        medicineTranslations.zu[key] = values[1];
        medicineTranslations.st[key] = values[2];
    }
);

export default medicineTranslations;
