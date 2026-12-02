
import {
    getCalendarDateKey,
    getTodayDateKey,
    isValidCalendarDate
} from "./formatters";

export const STOCK_FILTERS = [
    { value: "all", label: "all" },
    { value: "normal", label: "normal" },
    { value: "low", label: "low" },
    { value: "critical", label: "critical" }
];

export const CRITICAL_STOCK_LIMIT = 50;
export const LOW_STOCK_LIMIT = 100;
export const EXPIRY_WARNING_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

// ==========================================
// STOCK QUANTITY
// ==========================================

export function getMedicineQuantity(medicine) {
    const value =
        medicine?.current_quantity ??
        medicine?.current_stock ??
        medicine?.stock_quantity ??
        medicine?.quantity ??
        0;

    const quantity = Number(value);

    return Number.isFinite(quantity)
        ? quantity
        : null;
}

// ==========================================
// STOCK STATUS KEY
// ==========================================

export function getStockStatusKey(quantity) {
    if (
        quantity === null ||
        quantity === undefined ||
        quantity === ""
    ) {
        return "unknown";
    }

    const stock = Number(quantity);

    if (!Number.isFinite(stock)) {
        return "unknown";
    }

    if (stock <= CRITICAL_STOCK_LIMIT) {
        return "critical";
    }

    if (stock <= LOW_STOCK_LIMIT) {
        return "low";
    }

    return "normal";
}

// ==========================================
// INVENTORY STATISTICS
// ==========================================

export function getMedicineStatistics(
    medicines = []
) {
    const result = {
        totalMedicines: 0,
        totalStock: 0,
        normal: 0,
        low: 0,
        critical: 0,
        unknown: 0
    };

    if (!Array.isArray(medicines)) {
        return result;
    }

    result.totalMedicines = medicines.length;

    medicines.forEach(medicine => {
        const quantity =
            getMedicineQuantity(medicine);

        const status =
            getStockStatusKey(quantity);

        if (quantity !== null) {
            result.totalStock += quantity;
        }

        result[status] += 1;
    });

    return result;
}

// ==========================================
// MEDICINE CATEGORIES
// ==========================================

export function getMedicineCategories(
    medicines = []
) {
    if (!Array.isArray(medicines)) {
        return [];
    }

    return Array.from(
        new Set(
            medicines
                .map(item => item.category_name)
                .filter(Boolean)
        )
    ).sort((a, b) =>
        String(a).localeCompare(String(b))
    );
}

// ==========================================
// SEARCH TEXT
// ==========================================

export function getMedicineSearchText(medicine) {
    return [
        medicine?.medicine_name,
        medicine?.generic_name,
        medicine?.brand_name,
        medicine?.category_name,
        medicine?.batch_number,
        medicine?.barcode,
        medicine?.sku,
        medicine?.supplier_name
    ]
        .filter(value =>
            value !== null &&
            value !== undefined
        )
        .map(String)
        .join(" ")
        .toLowerCase();
}

// ==========================================
// FILTER MEDICINES
// ==========================================

export function filterMedicines(
    medicines,
    {
        search = "",
        status = "all",
        category = null
    } = {}
) {
    if (!Array.isArray(medicines)) {
        return [];
    }

    const query = String(search)
        .trim()
        .toLowerCase();

    return medicines.filter(medicine => {
        const quantity =
            getMedicineQuantity(medicine);

        const medicineStatus =
            getStockStatusKey(quantity);

        const matchesSearch =
            getMedicineSearchText(medicine)
                .includes(query);

        const matchesStatus =
            status === "all" ||
            medicineStatus === status;

        const matchesCategory =
            category === null ||
            medicine.category_name === category;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesCategory
        );
    });
}

// ==========================================
// EXPIRY STATUS
// ==========================================

export function getMedicineExpiryStatus(
    value,
    todayKey = getTodayDateKey(
        "Africa/Johannesburg"
    )
) {
    if (!value) {
        return {
            key: "noExpiryInformation",
            type: "neutral",
            days: null
        };
    }

    const expiryKey = getCalendarDateKey(value);

    if (
        !expiryKey ||
        !isValidCalendarDate(todayKey)
    ) {
        return {
            key: "invalidExpiryDate",
            type: "neutral",
            days: null
        };
    }

    const expiry = Date.parse(
        `${expiryKey}T00:00:00.000Z`
    );

    const today = Date.parse(
        `${todayKey}T00:00:00.000Z`
    );

    const days = Math.round(
        (expiry - today) / DAY_MS
    );

    if (days < 0) {
        return {
            key: "expired",
            type: "danger",
            days
        };
    }

    if (days === 0) {
        return {
            key: "expiresToday",
            type: "danger",
            days
        };
    }

    if (days <= EXPIRY_WARNING_DAYS) {
        return {
            key: "expiresWithin30Days",
            type: "warning",
            days
        };
    }

    return {
        key: "withinExpiryDate",
        type: "success",
        days
    };
}
