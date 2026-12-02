const entries = {
    supplierNetwork: [
        "Manage your supplier network",
        "Phatha inethiwekhi yabahlinzeki",
        "Laola marang-rang a bafani"
    ],

    supplierDirectory: [
        "Supplier Directory",
        "Uhlu lwabahlinzeki",
        "Lenane la bafani"
    ],

    totalSuppliers: [
        "Total Suppliers",
        "Inani labahlinzeki",
        "Palo ea bafani"
    ],

    supplierId: [
        "Supplier ID",
        "Inombolo yomhlinzeki",
        "Nomoro ea mofani"
    ],

    searchSuppliers: [
        "Search suppliers...",
        "Sesha abahlinzeki...",
        "Batla bafani..."
    ],

    viewSupplierDetails: [
        "View Supplier Details",
        "Buka imininingwane yomhlinzeki",
        "Sheba lintlha tsa mofani"
    ],

    supplierResults: [
        "{count} suppliers found",
        "Kutholakale abahlinzeki abayi-{count}",
        "Ho fumanoe bafani ba {count}"
    ],

    noSuppliers: [
        "No suppliers found",
        "Abekho abahlinzeki abatholakele",
        "Ha ho bafani ba fumanoeng"
    ],

    noSuppliersDescription: [
        "Try changing your search.",
        "Zama ukushintsha ukusesha kwakho.",
        "Leka ho fetola patlo ea hao."
    ],

    supplierLoadFailed: [
        "Unable to load suppliers.",
        "Ayikwazi ukulayisha abahlinzeki.",
        "Ha e khone ho kenya bafani."
    ],

    invalidSupplierResponse: [
        "Unexpected supplier API response.",
        "Impendulo yomhlinzeki ayilindelekile.",
        "Karabo ea mofani ha e ea lebelloa."
    ],

    supplierUnavailable: [
        "Supplier information unavailable.",
        "Imininingwane yomhlinzeki ayitholakali.",
        "Lintlha tsa mofani ha li fumanehe."
    ],

    missingSupplierId: [
        "Supplier ID is missing.",
        "Inombolo yomhlinzeki ayikho.",
        "Nomoro ea mofani ha e eo."
    ],

    noContactPerson: [
        "No contact person",
        "Akekho umuntu wokuxhumana",
        "Ha ho motho oa puisano"
    ],

    noPhoneNumber: [
        "No phone number",
        "Ayikho inombolo yocingo",
        "Ha ho nomoro ea mohala"
    ],

    noEmailAddress: [
        "No email address",
        "Alikho ikheli le-imeyili",
        "Ha ho aterese ea imeile"
    ],

    locationUnavailable: [
        "Location unavailable",
        "Indawo ayitholakali",
        "Sebaka ha se fumanehe"
    ],

    contactInformation: [
        "Contact Information",
        "Imininingwane yokuxhumana",
        "Lintlha tsa puisano"
    ],

    addressInformation: [
        "Address Information",
        "Imininingwane yekheli",
        "Lintlha tsa aterese"
    ],

    callSupplier: [
        "Call Supplier",
        "Shayela umhlinzeki",
        "Letsetsa mofani"
    ],

    emailSupplier: [
        "Email Supplier",
        "Thumela i-imeyili kumhlinzeki",
        "Romella mofani imeile"
    ],

    invalidPhoneNumber: [
        "The supplier phone number is invalid.",
        "Inombolo yocingo yomhlinzeki ayivumelekile.",
        "Nomoro ea mohala ea mofani ha ea nepahala."
    ],

    invalidSupplierEmail: [
        "The supplier email address is invalid.",
        "Ikheli le-imeyili lomhlinzeki alivumelekile.",
        "Aterese ea imeile ea mofani ha ea nepahala."
    ],

    phoneApplicationError: [
        "Unable to open the phone application.",
        "Ayikwazi ukuvula uhlelo locingo.",
        "Ha e khone ho bula sesebelisoa sa mohala."
    ],

    emailApplicationError: [
        "Unable to open an email application.",
        "Ayikwazi ukuvula uhlelo lwe-imeyili.",
        "Ha e khone ho bula sesebelisoa sa imeile."
    ],

    associatedMedicines: [
        "Associated Medicines",
        "Imithi ehlobene",
        "Meriana e amanang"
    ],

    supplierInventory: [
        "Supplier Inventory",
        "Isitoko somhlinzeki",
        "Setoko sa mofani"
    ],

    inventoryStatistics: [
        "Inventory Statistics",
        "Izibalo zesitoko",
        "Lipalopalo tsa setoko"
    ],

    requiresAttention: [
        "Requires Attention",
        "Kudinga ukunakwa",
        "E hloka tlhokomelo"
    ],

    lowAndCriticalStock: [
        "Low and Critical Stock",
        "Isitoko esiphansi nesibucayi",
        "Setoko se tlase le se mahlonoko"
    ],

    noAssociatedMedicines: [
        "No associated medicines",
        "Ayikho imithi ehlobene",
        "Ha ho meriana e amanang"
    ],

    associatedMedicinesDescription: [
        "No medicine records are currently linked to this supplier.",
        "Ayikho imininingwane yemithi exhunywe kulo mhlinzeki.",
        "Ha ho lirekoto tsa meriana tse hokahaneng le mofani enoa."
    ],

    supplierMedicinesError: [
        "Unable to retrieve associated medicines.",
        "Ayikwazi ukuthola imithi ehlobene.",
        "Ha e khone ho fumana meriana e amanang."
    ],

    supplierStatisticsNotice: [
        "These quantities represent stock recorded in your IMS, not stock available at the supplier's warehouse.",
        "Lawa manani amele isitoko esibhaliswe ku-IMS yakho, hhayi isitoko esisendaweni yomhlinzeki.",
        "Lipalo tsena li emela setoko se ngolisitsoeng ho IMS, eseng setoko se polokelong ea mofani."
    ],

    supplierReadOnly: [
        "Supplier records are read-only in the mobile companion.",
        "Imininingwane yabahlinzeki ingafundwa kuphela.",
        "Lirekoto tsa bafani li ka baloa feela."
    ]
};

export const supplierTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(
    ([key, values]) => {
        supplierTranslations.en[key] = values[0];
        supplierTranslations.zu[key] = values[1];
        supplierTranslations.st[key] = values[2];
    }
);

export default supplierTranslations;