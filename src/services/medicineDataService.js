
import {
    getMedicines,
    ApiError
} from "../api/api";

// ==========================================
// VALIDATE MEDICINE ID
// ==========================================

function validateMedicineId(medicineId) {
    const id = Number(medicineId);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        throw new ApiError(
            "Invalid medicine ID.",
            400,
            "INVALID_REQUEST"
        );
    }

    return id;
}

// ==========================================
// LOAD LIVE MEDICINE RECORD
// ==========================================

export async function getLiveMedicine(
    medicineId
) {
    const id =
        validateMedicineId(medicineId);

    const medicines =
        await getMedicines();

    const medicine = medicines.find(
        item =>
            Number(item?.medicine_id) === id
    );

    if (!medicine) {
        throw new ApiError(
            "This medicine is no longer available.",
            404,
            "NOT_FOUND"
        );
    }

    return medicine;
}

// ==========================================
// MEDICINE RECORD COMPARISON
// ==========================================

export function isSameMedicine(
    first,
    second
) {
    const firstId =
        Number(first?.medicine_id);

    const secondId =
        Number(second?.medicine_id);

    return (
        Number.isSafeInteger(firstId) &&
        firstId > 0 &&
        firstId === secondId
    );
}
