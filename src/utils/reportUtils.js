
export const REPORT_TYPES = [
  {
    id: "inventory",
    title: "Inventory Value",
    description: "Recorded inventory valuation",
    icon: "wallet-outline",
    color: "#0876C9",
    group: "Inventory",
    snapshot: true,
  },
  {
    id: "low-stock",
    title: "Low Stock",
    description: "Medicines requiring replenishment",
    icon: "warning-outline",
    color: "#D97706",
    group: "Inventory",
    snapshot: true,
  },
  {
    id: "expiry",
    title: "Expiry",
    description: "Expired and expiring batches",
    icon: "calendar-outline",
    color: "#DC2626",
    group: "Inventory",
    snapshot: true,
  },
  {
    id: "categories",
    title: "Category Analysis",
    description: "Inventory grouped by category",
    icon: "pie-chart-outline",
    color: "#7C3AED",
    group: "Inventory",
    snapshot: true,
  },
  {
    id: "movement",
    title: "Stock Movement Analysis",
    description: "Recorded stock transactions",
    icon: "swap-horizontal-outline",
    color: "#059669",
    group: "Inventory",
  },
  {
    id: "loss",
    title: "Stock Loss Analysis",
    description: "Damaged, expired and lost stock",
    icon: "trash-outline",
    color: "#DC2626",
    group: "Inventory",
  },
  {
    id: "expenditure",
    title: "Monthly Expenditure",
    description: "Monthly procurement order values",
    icon: "bar-chart-outline",
    color: "#0876C9",
    group: "Procurement",
  },
  {
    id: "suppliers",
    title: "Supplier Performance",
    description: "Supplier order completion",
    icon: "business-outline",
    color: "#059669",
    group: "Procurement",
  },
  {
    id: "orders",
    title: "Purchase Order Analysis",
    description: "Purchase order status and value",
    icon: "clipboard-outline",
    color: "#7C3AED",
    group: "Procurement",
  },
  {
    id: "returns",
    title: "Returns Analysis",
    description: "Recorded return transactions",
    icon: "return-down-back-outline",
    color: "#D97706",
    group: "Procurement",
  },
];

// ==========================================
// NUMBERS AND CURRENCY
// ==========================================

export const reportNumber = (value) => {
  const number = Number(value ?? 0);

  return Number.isFinite(number)
    ? number
    : 0;
};

export const formatNumber = (value) =>
  reportNumber(value).toLocaleString("en-ZA");

export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(reportNumber(value));

// ==========================================
// DATE UTILITIES
// ==========================================

export const getDateKey = (
  date = new Date()
) => {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1)
      .padStart(2, "0"),
    String(date.getDate())
      .padStart(2, "0"),
  ].join("-");
};

export const isValidDate = (value) => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(
      String(value)
    )
  ) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00Z`
  );

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

export const getDateRange = (days = 30) => {
  const end = new Date();
  const start = new Date(end);

  start.setDate(
    start.getDate() - (days - 1)
  );

  return {
    startDate: getDateKey(start),
    endDate: getDateKey(end),
  };
};

export const formatDate = (value) => {
  if (!value) return "Not available";

  const key = String(value).slice(0, 10);

  if (!isValidDate(key)) {
    return "Not available";
  }

  const [year, month, day] = key.split("-");

  return `${day}/${month}/${year}`;
};

export const validateDateRange = (
  startDate,
  endDate
) => {
  if (
    !isValidDate(startDate) ||
    !isValidDate(endDate)
  ) {
    return "Enter valid dates in YYYY-MM-DD format.";
  }

  if (startDate > endDate) {
    return "Start date cannot be after end date.";
  }

  if (endDate > getDateKey()) {
    return "End date cannot be in the future.";
  }

  return "";
};

// ==========================================
// TEXT FORMATTING
// ==========================================

export const formatLabel = (value) =>
  String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

export const formatCell = (
  value,
  type = "text"
) => {
  if (value == null || value === "") {
    return "—";
  }

  if (type === "currency") {
    return formatCurrency(value);
  }

  if (type === "number") {
    return formatNumber(value);
  }

  if (type === "date") {
    return formatDate(value);
  }

  if (type === "percentage") {
    return `${reportNumber(value).toFixed(1)}%`;
  }

  return String(value);
};

// ==========================================
// HTML EXPORT SAFETY
// ==========================================

export const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ==========================================
// CSV EXPORT SAFETY
// ==========================================

export const escapeCsv = (value) => {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  // from user-entered text fields.

  if (
    typeof value !== "number" &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
};
