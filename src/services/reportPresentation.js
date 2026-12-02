import {
    isValidDate
} from "../utils/reportUtils";

const LABEL_KEYS = {
    "Inventory Value": "inventoryValue",
    "Low Stock": "lowStock",
    "Critical Stock": "criticalStock",
    "Normal Stock": "normalStock",
    "Expiry": "expiry",
    "Category Analysis": "categoryAnalysis",
    "Stock Movement Analysis": "stockMovementAnalysis",
    "Stock Loss Analysis": "stockLossAnalysis",
    "Monthly Expenditure": "monthlyExpenditure",
    "Supplier Performance": "supplierPerformance",
    "Purchase Order Analysis": "purchaseOrderAnalysis",
    "Returns Analysis": "returnsAnalysis",
    "Inventory": "inventory",
    "Procurement": "procurement",
    "Total Medicines": "totalMedicines",
    "Total Units": "totalUnits",
    "Stock Distribution": "stockDistribution",
    "Recorded Value": "recordedValue",
    "Medicine": "medicines",
    "Category": "category",
    "Units": "units",
    "Status": "status",
    "Unit Price": "unitPrice",
    "Quantity": "quantity",
    "Supplier": "suppliers",
    "Batch Number": "batchNumber",
    "Expiry Date": "expiryDate",
    "Order Number": "orderNumber",
    "Order Date": "orderDate",
    "Total Orders": "totalOrders",
    "Pending": "pending",
    "Completed": "completed",
    "Delivered": "delivered",
    "Received": "received",
    "Cancelled": "cancelled",
    "Stock In": "stockIn",
    "Stock Out": "stockOut",
    "Returns": "return",
    "Total Records": "totalRecords",
    "Transaction Date": "transactionDate",
    "Transaction Number": "transactionNumber",
    "Transaction Type": "transactionType"
};

export function translateReportLabel(label, t) {
    const key = LABEL_KEYS[label];

    if (!key) return label;

    const translated = t(key);

    return translated === key
        ? label
        : translated;
}

export function formatReportValue(
    value,
    type,
    preferences
) {
    const {
        locale = "en-ZA",
        formatCalendarDate
    } = preferences;

    if (value == null || value === "") {
        return "—";
    }

    if (type === "date") {
        return formatCalendarDate(value);
    }

    if (
        ["number", "currency", "percentage"]
            .includes(type)
    ) {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return "—";
        }

        if (type === "currency") {
            return new Intl.NumberFormat(
                locale,
                {
                    style: "currency",
                    currency: "ZAR"
                }
            ).format(number);
        }

        if (type === "percentage") {
            return new Intl.NumberFormat(
                locale,
                {
                    style: "percent",
                    maximumFractionDigits: 1
                }
            ).format(number / 100);
        }

        return new Intl.NumberFormat(
            locale
        ).format(number);
    }

    return String(value);
}

export function presentReport(report, preferences) {
    if (!report) return null;

    const { t } = preferences;

    return {
        ...report,

        title: translateReportLabel(
            report.title,
            t
        ),

        chartTitle: translateReportLabel(
            report.chartTitle,
            t
        ),

        metrics: report.metrics.map(item => ({
            ...item,
            label: translateReportLabel(
                item.label,
                t
            )
        })),

        columns: report.columns.map(item => ({
            ...item,
            label: translateReportLabel(
                item.label,
                t
            )
        })),

        chart: report.chart.map(item => ({
            ...item,
            label: translateReportLabel(
                item.label,
                t
            )
        }))
    };
}

export function getPreferredDateRange(
    days,
    timeZone = "Africa/Johannesburg"
) {
    const parts = new Intl.DateTimeFormat(
        "en-GB",
        {
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }
    ).formatToParts(new Date());

    const get = type =>
        parts.find(item => item.type === type)?.value;

    const endDate =
        `${get("year")}-${get("month")}-${get("day")}`;

    const start = new Date(
        `${endDate}T00:00:00Z`
    );

    start.setUTCDate(
        start.getUTCDate() -
        Math.max(0, days - 1)
    );

    return {
        startDate: start.toISOString().slice(0, 10),
        endDate
    };
}

export function validatePreferredDateRange(
    startDate,
    endDate,
    timeZone
) {
    if (
        !isValidDate(startDate) ||
        !isValidDate(endDate)
    ) {
        return false;
    }

    const today = getPreferredDateRange(
        1,
        timeZone
    ).endDate;

    return (
        startDate <= endDate &&
        endDate <= today
    );
}