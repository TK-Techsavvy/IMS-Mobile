import {
    getMedicineStatistics
} from "./medicineUtils";

// ==========================================
// SEARCH AND FILTER SUPPLIERS
// ==========================================

export function filterSuppliers(
    suppliers = [],
    search = ""
) {
    if (!Array.isArray(suppliers)) {
        return [];
    }

    const query = String(search ?? "")
        .trim()
        .toLowerCase();

    if (!query) {
        return suppliers;
    }

    return suppliers.filter(supplier => {
        const searchableText = [
            supplier?.supplier_id,
            supplier?.supplier_name,
            supplier?.contact_person,
            supplier?.email,
            supplier?.phone,
            supplier?.address,
            supplier?.city,
            supplier?.province,
            supplier?.postal_code
        ]
            .filter(value =>
                value !== null &&
                value !== undefined
            )
            .map(value => String(value))
            .join(" ")
            .toLowerCase();

        return searchableText.includes(query);
    });
}

// ==========================================
// FORMAT SUPPLIER LOCATION
// ==========================================

export function formatSupplierLocation(
    supplier
) {
    return [
        supplier?.city,
        supplier?.province
    ]
        .map(value =>
            String(value ?? "").trim()
        )
        .filter(Boolean)
        .join(", ");
}

// ==========================================
// FORMAT COMPLETE SUPPLIER ADDRESS
// ==========================================

export function formatSupplierAddress(
    supplier
) {
    return [
        supplier?.address,
        supplier?.city,
        supplier?.province,
        supplier?.postal_code
    ]
        .map(value =>
            String(value ?? "").trim()
        )
        .filter(Boolean)
        .join(", ");
}

// ==========================================
// VALIDATE AND NORMALISE SUPPLIER PHONE
// ==========================================

export function normaliseSupplierPhone(
    value
) {
    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    const phone = String(value)
        .trim()
        .replace(/[\s().-]/g, "");

    const validPhone =
        /^\+?\d{7,15}$/;

    if (!validPhone.test(phone)) {
        return "";
    }

    return phone;
}

// ==========================================
// VALIDATE AND NORMALISE SUPPLIER EMAIL
// ==========================================

export function normaliseSupplierEmail(
    value
) {
    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    const email = String(value).trim();

    const validEmail =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!validEmail.test(email)) {
        return "";
    }

    return email;
}

// ==========================================
// SUPPLIER INVENTORY STATISTICS
// ==========================================

export function getSupplierStatistics(
    medicines = []
) {
    const validMedicines =
        Array.isArray(medicines)
            ? medicines
            : [];

    const statistics =
        getMedicineStatistics(validMedicines);

    const lowStock =
        Number(statistics.low ?? 0);

    const criticalStock =
        Number(statistics.critical ?? 0);

    return {
        ...statistics,

        requiresAttention:
            lowStock + criticalStock
    };
}

// ==========================================
// VALIDATE SUPPLIER RESPONSE
// ==========================================

export function isValidSupplier(
    supplier
) {
    return Boolean(
        supplier &&
        typeof supplier === "object" &&
        !Array.isArray(supplier) &&
        supplier.supplier_id !== null &&
        supplier.supplier_id !== undefined
    );
}