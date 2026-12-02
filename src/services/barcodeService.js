import {
    getMedicines
} from "../api/api";

// ==========================================
// SUPPORTED BARCODE TYPES
// ==========================================

export const SUPPORTED_BARCODE_TYPES = [
    "ean13",
    "ean8",
    "upc_a",
    "upc_e",
    "code128",
    "code39",
    "code93",
    "itf14",
    "codabar",
    "qr",
    "datamatrix",
    "pdf417",
    "aztec"
];

// ==========================================
// NORMALISE BARCODE
// ==========================================

export function normaliseBarcode(value) {
    return String(value ?? "").trim();
}

// ==========================================
// VALIDATE BARCODE OR SKU
// ==========================================

export function isValidBarcode(value) {
    const code = normaliseBarcode(value);

    return (
        code.length > 0 &&
        code.length <= 255 &&
        !/[\x00-\x1F\x7F]/.test(code)
    );
}

// ==========================================
// FIND EXACT MEDICINE MATCHES
// ==========================================

export function findBarcodeMatches(
    medicines = [],
    value
) {
    const code = normaliseBarcode(value);

    if (
        !isValidBarcode(code) ||
        !Array.isArray(medicines)
    ) {
        return [];
    }

    const results = medicines.filter(medicine => {
        if (!medicine) return false;

        const barcode = normaliseBarcode(
            medicine.barcode
        );

        const sku = normaliseBarcode(
            medicine.sku
        );

        return (
            (barcode !== "" && barcode === code) ||
            (
                sku !== "" &&
                sku.toLowerCase() === code.toLowerCase()
            )
        );
    });

    const seen = new Set();

    return results.filter(medicine => {
        const id = medicine.medicine_id;

        if (id == null) return true;

        const key = String(id);

        if (seen.has(key)) {
            return false;
        }

        seen.add(key);

        return true;
    });
}

// ==========================================
// LOOK UP MEDICINE
// ==========================================

export async function lookupBarcode(value) {
    const code = normaliseBarcode(value);

    if (!isValidBarcode(code)) {
        throw new Error("invalidBarcode");
    }

    const medicines = await getMedicines();

    if (!Array.isArray(medicines)) {
        throw new Error("invalidMedicineResponse");
    }

    const matches = findBarcodeMatches(
        medicines,
        code
    );

    return {
        code,
        matches,
        count: matches.length,
        checkedAt: new Date().toISOString()
    };
}