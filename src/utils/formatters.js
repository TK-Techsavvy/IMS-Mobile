
export const DEFAULT_DATE_FORMAT = "DD/MM/YYYY";
export const DEFAULT_TIME_ZONE = "Africa/Johannesburg";
export const DEFAULT_LOCALE = "en-ZA";

export const SUPPORTED_DATE_FORMATS = [
    "DD/MM/YYYY",
    "MM/DD/YYYY",
    "YYYY-MM-DD",
    "DD-MM-YYYY"
];

// ==========================================
// VALIDATE TIME ZONE
// ==========================================

export function isValidTimeZone(timeZone) {
    try {
        new Intl.DateTimeFormat("en-GB", {
            timeZone
        });

        return typeof timeZone === "string";
    } catch {
        return false;
    }
}

// ==========================================
// VALIDATE CALENDAR DATE
// ==========================================

export function isValidCalendarDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(
        `${value}T00:00:00.000Z`
    );

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

// ==========================================
// SAFE DATE PARSING
// ==========================================

export function parseTimestamp(value) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    if (
        typeof value !== "string" &&
        typeof value !== "number" &&
        !(value instanceof Date)
    ) {
        return null;
    }

    const date = value instanceof Date
        ? new Date(value.getTime())
        : new Date(value);

    return Number.isNaN(date.getTime())
        ? null
        : date;
}

// ==========================================
// CALENDAR DATE KEY
// ==========================================

export function getCalendarDateKey(value) {
    if (typeof value !== "string") {
        return null;
    }

    const match = value.match(
        /^(\d{4}-\d{2}-\d{2})(?:$|T| )/
    );

    if (!match) return null;

    return isValidCalendarDate(match[1])
        ? match[1]
        : null;
}

// ==========================================
// TIMESTAMP DATE KEY
// ==========================================

export function getTimestampDateKey(
    value,
    timeZone = DEFAULT_TIME_ZONE
) {
    const date = parseTimestamp(value);

    if (!date) return null;

    const zone = isValidTimeZone(timeZone)
        ? timeZone
        : DEFAULT_TIME_ZONE;

    try {
        const parts = new Intl.DateTimeFormat(
            "en-GB",
            {
                timeZone: zone,
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                calendar: "gregory",
                numberingSystem: "latn"
            }
        ).formatToParts(date);

        const getPart = type =>
            parts.find(
                part => part.type === type
            )?.value;

        return [
            getPart("year"),
            getPart("month"),
            getPart("day")
        ].join("-");
    } catch {
        return null;
    }
}

// ==========================================
// APPLY DATE FORMAT
// ==========================================

export function applyDateFormat(
    dateKey,
    pattern = DEFAULT_DATE_FORMAT,
    fallback = "Not available"
) {
    if (!isValidCalendarDate(dateKey)) {
        return fallback;
    }

    const selectedPattern =
        SUPPORTED_DATE_FORMATS.includes(pattern)
            ? pattern
            : DEFAULT_DATE_FORMAT;

    const [year, month, day] =
        dateKey.split("-");

    return selectedPattern
        .replace("YYYY", year)
        .replace("MM", month)
        .replace("DD", day);
}

// ==========================================
// FORMAT CALENDAR DATE
// ==========================================

export function formatCalendarDate(
    value,
    pattern = DEFAULT_DATE_FORMAT,
    fallback = "Not available"
) {
    return applyDateFormat(
        getCalendarDateKey(value),
        pattern,
        fallback
    );
}

// ==========================================
// FORMAT TIMESTAMP DATE
// ==========================================

export function formatTimestampDate(
    value,
    pattern = DEFAULT_DATE_FORMAT,
    timeZone = DEFAULT_TIME_ZONE,
    fallback = "Not available"
) {
    return applyDateFormat(
        getTimestampDateKey(value, timeZone),
        pattern,
        fallback
    );
}

// ==========================================
// FORMAT GENERAL DATE
// ==========================================

export function formatDisplayDate(
    value,
    pattern = DEFAULT_DATE_FORMAT,
    timeZone = DEFAULT_TIME_ZONE,
    fallback = "Not available"
) {
    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return formatCalendarDate(
            value,
            pattern,
            fallback
        );
    }

    return formatTimestampDate(
        value,
        pattern,
        timeZone,
        fallback
    );
}

// ==========================================
// FORMAT TIME
// ==========================================

export function formatDisplayTime(
    value,
    timeZone = DEFAULT_TIME_ZONE,
    locale = DEFAULT_LOCALE,
    fallback = "Not available"
) {
    const date = parseTimestamp(value);

    if (!date) return fallback;

    const zone = isValidTimeZone(timeZone)
        ? timeZone
        : DEFAULT_TIME_ZONE;

    try {
        return new Intl.DateTimeFormat(
            locale,
            {
                timeZone: zone,
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23"
            }
        ).format(date);
    } catch {
        return fallback;
    }
}

// ==========================================
// FORMAT DATE AND TIME
// ==========================================

export function formatDisplayDateTime(
    value,
    pattern = DEFAULT_DATE_FORMAT,
    timeZone = DEFAULT_TIME_ZONE,
    locale = DEFAULT_LOCALE,
    fallback = "Not available"
) {
    // Calendar-only values have no time component.
    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return formatCalendarDate(
            value,
            pattern,
            fallback
        );
    }

    if (!parseTimestamp(value)) {
        return fallback;
    }

    const date = formatTimestampDate(
        value,
        pattern,
        timeZone,
        fallback
    );

    const time = formatDisplayTime(
        value,
        timeZone,
        locale,
        fallback
    );

    if (
        date === fallback ||
        time === fallback
    ) {
        return fallback;
    }

    return `${date} ${time}`;
}

// ==========================================
// FORMAT NUMBERS
// ==========================================

export function formatDisplayNumber(
    value,
    locale = DEFAULT_LOCALE,
    options = {}
) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "—";
    }

    try {
        return new Intl.NumberFormat(
            locale,
            options
        ).format(number);
    } catch {
        return String(number);
    }
}

// ==========================================
// FORMAT SOUTH AFRICAN CURRENCY
// ==========================================

export function formatDisplayCurrency(
    value,
    locale = DEFAULT_LOCALE
) {
    return formatDisplayNumber(
        value,
        locale,
        {
            style: "currency",
            currency: "ZAR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );
}

// ==========================================
// FORMAT PERCENTAGE
// ==========================================

export function formatDisplayPercentage(
    value,
    locale = DEFAULT_LOCALE,
    decimals = 1
) {
    return formatDisplayNumber(
        value,
        locale,
        {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }
    ) + "%";
}

// ==========================================
// TODAY IN SELECTED TIME ZONE
// ==========================================

export function getTodayDateKey(
    timeZone = DEFAULT_TIME_ZONE
) {
    return getTimestampDateKey(
        new Date(),
        timeZone
    );
}

// ==========================================
// GET HOUR IN SELECTED TIME ZONE
// ==========================================

export function getHourInTimeZone(
    value = new Date(),
    timeZone = DEFAULT_TIME_ZONE
) {
    const date = parseTimestamp(value);

    if (!date) return null;

    try {
        const result = new Intl.DateTimeFormat(
            "en-GB",
            {
                timeZone,
                hour: "2-digit",
                hourCycle: "h23",
                numberingSystem: "latn"
            }
        ).format(date);

        const hour = Number(result);

        return Number.isFinite(hour)
            ? hour
            : null;
    } catch {
        return null;
    }
}
