
import { COLORS } from "../theme/colors";

// ==========================================
// NORMALISE TRANSACTION TYPE
// ==========================================

export const normaliseTransactionType = (
  value
) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ");
};

// ==========================================
// TRANSACTION TYPE CONFIGURATION
// ==========================================

export const getTransactionType = (type) => {
  const value = normaliseTransactionType(type);

  if (
    value === "stock in" ||
    value.startsWith("stock in ")
  ) {
    return {
      label: type || "Stock In",
      direction: "in",
      color: COLORS.green,
      background: COLORS.greenLight,
      icon: "arrow-down-outline",
    };
  }

  if (
    value === "stock out" ||
    value.startsWith("stock out ") ||
    value === "sales"
  ) {
    return {
      label: type || "Stock Out",
      direction: "out",
      color: COLORS.orange,
      background: COLORS.orangeLight,
      icon: "arrow-up-outline",
    };
  }

  if (
    value.includes("return")
  ) {
    return {
      label: type || "Return",
      direction: "other",
      color: "#7C3AED",
      background: "#EDE9FE",
      icon: "return-down-back-outline",
    };
  }

  if (value.includes("adjustment")) {
    return {
      label: type || "Adjustment",
      direction: "other",
      color: COLORS.blue,
      background: COLORS.blueLight,
      icon: "swap-horizontal-outline",
    };
  }

  return {
    label: type || "Unknown",
    direction: "other",
    color: COLORS.muted,
    background: COLORS.border,
    icon: "receipt-outline",
  };
};

// ==========================================
// SAFE NUMBER CONVERSION
// ==========================================

export const transactionNumber = (value) => {
  const number = Number(value ?? 0);

  return Number.isFinite(number)
    ? number
    : 0;
};

// ==========================================
// FORMAT QUANTITY
// ==========================================

export const formatTransactionQuantity = (
  value
) => {
  return transactionNumber(value)
    .toLocaleString("en-ZA");
};

// ==========================================
// DISPLAY STOCK MOVEMENT
// ==========================================

export const formatMovementQuantity = (
  quantity,
  type
) => {
  const config = getTransactionType(type);
  const value = transactionNumber(quantity);

  const absolute = Math.abs(value)
    .toLocaleString("en-ZA");

  if (config.direction === "in") {
    return `+${absolute}`;
  }

  if (config.direction === "out") {
    return `−${absolute}`;
  }

  return value.toLocaleString("en-ZA");
};

// ==========================================
// TRANSACTION DATE
// ==========================================

export const getDateKey = (value) => {
  if (!value) {
    return "";
  }

  const date = String(value).slice(0, 10);

  return isValidDateKey(date)
    ? date
    : "";
};

export const isValidDateKey = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00Z`
  );

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.toISOString().slice(0, 10)
    === value;
};

export const formatTransactionDate = (
  value
) => {
  const date = getDateKey(value);

  if (!date) {
    return "Not available";
  }

  const [year, month, day] = date.split("-");

  return `${day}/${month}/${year}`;
};

// ==========================================
// LOCAL DATE KEY
// ==========================================

export const getLocalDateKey = (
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

// ==========================================
// DATE RANGE VALIDATION
// ==========================================

export const validateDateRange = (
  from,
  to
) => {
  if (from && !isValidDateKey(from)) {
    return "Enter a valid start date (YYYY-MM-DD).";
  }

  if (to && !isValidDateKey(to)) {
    return "Enter a valid end date (YYYY-MM-DD).";
  }

  if (from && to && from > to) {
    return "The start date cannot be after the end date.";
  }

  return "";
};

// ==========================================
// TRANSACTION STATISTICS
// ==========================================

export const getTransactionStatistics = (
  transactions
) => {
  return transactions.reduce(
    (stats, transaction) => {
      const config = getTransactionType(
        transaction.transaction_type
      );

      const quantity = Math.abs(
        transactionNumber(transaction.quantity)
      );

      stats.total += 1;

      if (config.direction === "in") {
        stats.stockIn += quantity;
        stats.stockInRecords += 1;

      } else if (config.direction === "out") {
        stats.stockOut += quantity;
        stats.stockOutRecords += 1;

      } else {
        stats.other += 1;
      }

      return stats;
    },
    {
      total: 0,
      stockIn: 0,
      stockOut: 0,
      stockInRecords: 0,
      stockOutRecords: 0,
      other: 0,
    }
  );
};
