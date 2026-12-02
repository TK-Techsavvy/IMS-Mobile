
export const STORAGE_VALIDITY_MS =
    24 * 60 * 60 * 1000;

// ==========================================
// FORMAT STORAGE SIZE
// ==========================================

export function formatStorageSize(
    value,
    locale = "en-ZA"
) {

    const bytes = Number(value);

    if (
        !Number.isFinite(bytes) ||
        bytes < 0
    ) {

        return "—";
    }

    if (bytes === 0) {

        return "0 B";
    }

    const units = [
        "B",
        "KB",
        "MB",
        "GB",
        "TB"
    ];

    const index = Math.min(

        units.length - 1,

        Math.max(
            0,
            Math.floor(
                Math.log(bytes) /
                Math.log(1024)
            )
        )

    );

    const amount =
        bytes / Math.pow(1024, index);

    const formatted =
        new Intl.NumberFormat(
            locale,
            {
                maximumFractionDigits:
                    index === 0 ? 0 : 2
            }
        ).format(amount);

    return `${formatted} ${units[index]}`;
}

// ==========================================
// CALCULATE CACHE VALIDITY
// ==========================================

export function getStorageValidity(
    expiresAt,
    now = Date.now()
) {

    const expiration =
        expiresAt
            ? new Date(expiresAt).getTime()
            : NaN;

    if (
        !Number.isFinite(expiration) ||
        !Number.isFinite(now)
    ) {

        return {

            available: false,

            expired: false,

            remainingMs: 0,

            percentage: 0,

            hours: 0,

            minutes: 0

        };
    }

    const remainingMs =
        Math.max(
            0,
            expiration - now
        );

    const percentage =
        Math.min(
            100,
            Math.max(
                0,
                (
                    remainingMs /
                    STORAGE_VALIDITY_MS
                ) * 100
            )
        );

    const totalMinutes =
        Math.floor(
            remainingMs / 60000
        );

    return {

        available: true,

        expired:
            remainingMs === 0,

        remainingMs,

        percentage,

        hours:
            Math.floor(
                totalMinutes / 60
            ),

        minutes:
            totalMinutes % 60

    };
}

// ==========================================
// FORMAT REMAINING TIME
// ==========================================

export function formatStorageRemainingTime(
    validity
) {

    if (!validity?.available) {

        return "—";
    }

    if (validity.expired) {

        return "0h 00m";
    }

    const hours =
        validity.hours;

    const minutes =
        String(
            validity.minutes
        ).padStart(2, "0");

    return `${hours}h ${minutes}m`;
}
