const entries = {
    scanBarcode: [
        "Scan Barcode",
        "Skena ibhakhodi",
        "Skena barcode"
    ],
    barcodeScanner: [
        "Barcode Scanner",
        "Iskena sebhakhodi",
        "Sekena sa barcode"
    ],
    scanMedicine: [
        "Scan Medicine",
        "Skena umuthi",
        "Skena moriana"
    ],
    scanInstructions: [
        "Position the medicine barcode inside the scanning area.",
        "Beka ibhakhodi yomuthi endaweni yokuskena.",
        "Beha barcode ea moriana sebakeng sa ho skena."
    ],
    manualEntry: [
        "Manual Entry",
        "Faka ngesandla",
        "Kenya ka letsoho"
    ],
    enterBarcode: [
        "Enter barcode or SKU",
        "Faka ibhakhodi noma i-SKU",
        "Kenya barcode kapa SKU"
    ],
    searchMedicine: [
        "Find Medicine",
        "Thola umuthi",
        "Fumana moriana"
    ],
    cameraPermission: [
        "Camera Permission",
        "Imvume yekhamera",
        "Tumello ea khamera"
    ],
    cameraPermissionDescription: [
        "Camera access is required to scan medicine barcodes.",
        "Kudingeka imvume yekhamera ukuskena amabhakhodi emithi.",
        "Tumello ea khamera ea hlokahala ho skena barcode ea meriana."
    ],
    allowCamera: [
        "Allow Camera",
        "Vumela ikhamera",
        "Lumella khamera"
    ],
    openDeviceSettings: [
        "Open Device Settings",
        "Vula izilungiselelo zedivayisi",
        "Bula litlhophiso tsa sesebelisoa"
    ],
    cameraUnavailable: [
        "Camera unavailable. Use manual entry instead.",
        "Ikhamera ayitholakali. Faka ngesandla.",
        "Khamera ha e fumanehe. Kenya ka letsoho."
    ],
    invalidBarcode: [
        "Enter a valid barcode or SKU.",
        "Faka ibhakhodi noma i-SKU evumelekile.",
        "Kenya barcode kapa SKU e nepahetseng."
    ],
    searchingBarcode: [
        "Searching inventory...",
        "Isesha isitoko...",
        "E batla setokong..."
    ],
    barcodeResults: [
        "Barcode Results",
        "Imiphumela yebhakhodi",
        "Liphetho tsa barcode"
    ],
    barcodeFound: [
        "Medicine Found",
        "Umuthi utholakele",
        "Moriana o fumanoe"
    ],
    barcodeNotFound: [
        "Medicine Not Found",
        "Umuthi awutholakalanga",
        "Moriana ha o fumanoe"
    ],
    barcodeNotFoundDescription: [
        "No medicine matches this barcode or SKU.",
        "Awukho umuthi ofana nale bhakhodi noma i-SKU.",
        "Ha ho moriana o lumellanang le barcode kapa SKU ena."
    ],
    duplicateBarcode: [
        "Multiple Medicines Found",
        "Kutholwe imithi eminingi",
        "Ho fumanoe meriana e mengata"
    ],
    duplicateBarcodeDescription: [
        "Multiple records match this code. Select the correct medicine.",
        "Amarekhodi amaningi afana nale khodi. Khetha umuthi ofanele.",
        "Lirekoto tse ngata li tšoana le khoutu ena. Khetha moriana o nepahetseng."
    ],
    scanAgain: [
        "Scan Again",
        "Skena futhi",
        "Skena hape"
    ],
    scannedCode: [
        "Scanned Code",
        "Ikhodi eskeniwe",
        "Khoutu e skeniloeng"
    ],
    flashlight: [
        "Flashlight",
        "Isibani",
        "Lebone"
    ],
    cameraMode: [
        "Camera",
        "Ikhamera",
        "Khamera"
    ],
    barcodeLookupFailed: [
        "Unable to search the inventory. Please try again.",
        "Ayikwazanga ukusesha isitoko. Zama futhi.",
        "Ha e khone ho batla setokong. Leka hape."
    ],
    barcodeReadOnly: [
        "Scanning identifies medicines without changing stock quantities.",
        "Ukuskena kukhomba imithi ngaphandle kokushintsha isitoko.",
        "Ho skena ho khetholla meriana ntle le ho fetola setoko."
    ],
    viewMedicine: [
        "View Medicine Details",
        "Buka imininingwane yomuthi",
        "Sheba lintlha tsa moriana"
    ],
    matchCount: [
        "{count} matching medicines",
        "Imithi efanayo engu-{count}",
        "Meriana e tšoanang e {count}"
    ]
};

export const barcodeTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(([key, values]) => {
    barcodeTranslations.en[key] = values[0];
    barcodeTranslations.zu[key] = values[1];
    barcodeTranslations.st[key] = values[2];
});

export default barcodeTranslations;