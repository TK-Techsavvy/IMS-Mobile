
export const toNumber = (value) => {
  const number = Number(value ?? 0);

  return Number.isFinite(number)
    ? number
    : 0;
};

// ==========================================
// FORMAT SOUTH AFRICAN CURRENCY
// ==========================================

export const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(toNumber(value));
};

// ==========================================
// FORMAT QUANTITY
// ==========================================

export const formatQuantity = (value) => {
  return toNumber(value).toLocaleString("en-ZA");
};

// ==========================================
// FORMAT DATE
// ==========================================

export const formatOrderDate = (value) => {
  if (!value) {
    return "Not available";
  }

  const match = String(value).match(
    /^(\d{4})-(\d{2})-(\d{2})/
  );

  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-ZA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// ==========================================
// NORMALISE ORDER STATUS
// ==========================================

export const normaliseStatus = (status) => {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ");
};

// ==========================================
// ORDER STATUS CONFIGURATION
// ==========================================

export const getOrderStatus = (status) => {
  const value = normaliseStatus(status);

  const statuses = {
    pending: {
      label: "Pending",
      color: "#D97706",
      background: "#FEF3C7",
      icon: "time-outline",
    },

    approved: {
      label: "Approved",
      color: "#0876C9",
      background: "#DBEAFE",
      icon: "checkmark-circle-outline",
    },

    delivered: {
      label: "Delivered",
      color: "#059669",
      background: "#D1FAE5",
      icon: "checkmark-done-outline",
    },

    received: {
      label: "Received",
      color: "#059669",
      background: "#D1FAE5",
      icon: "checkmark-done-outline",
    },

    "partially received": {
      label: "Partially Received",
      color: "#7C3AED",
      background: "#EDE9FE",
      icon: "cube-outline",
    },

    delayed: {
      label: "Delayed",
      color: "#DC2626",
      background: "#FEE2E2",
      icon: "alert-circle-outline",
    },

    cancelled: {
      label: "Cancelled",
      color: "#64748B",
      background: "#E2E8F0",
      icon: "close-circle-outline",
    },

    returned: {
      label: "Returned",
      color: "#9333EA",
      background: "#F3E8FF",
      icon: "return-down-back-outline",
    },
  };

  return statuses[value] || {
    label: status || "Unknown",
    color: "#64748B",
    background: "#E2E8F0",
    icon: "help-circle-outline",
  };
};

// ==========================================
// CHECK OVERDUE DELIVERY
// ==========================================

export const isOrderOverdue = (order) => {
  if (!order?.expected_delivery) {
    return false;
  }

  const status = normaliseStatus(
    order.order_status
  );

  const activeStatuses = [
    "pending",
    "approved",
    "delayed",
    "partially received",
  ];

  if (!activeStatuses.includes(status)) {
    return false;
  }

  const match = String(
    order.expected_delivery
  ).match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!match) {
    return false;
  }

  const expected = `${match[1]}-${match[2]}-${match[3]}`;

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  return expected < today;
};

// ==========================================
// RECEIVING PROGRESS
// ==========================================

export const getReceivingProgress = (
  ordered,
  received
) => {
  const total = Math.max(0, toNumber(ordered));

  const completed = Math.max(
    0,
    toNumber(received)
  );

  const outstanding = Math.max(
    0,
    total - completed
  );

  const percentage =
    total > 0
      ? Math.min(
          100,
          Math.round((completed / total) * 100)
        )
      : 0;

  return {
    ordered: total,
    received: completed,
    outstanding,
    percentage,
  };
};
