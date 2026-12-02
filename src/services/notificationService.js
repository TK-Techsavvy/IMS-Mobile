
import * as SecureStore from "expo-secure-store";

import {
  getMedicines,
  getMedicineStock,
  getOrders,
} from "../api/api";

export const EXPIRY_WARNING_DAYS = 30;

// ==========================================
// DATE UTILITIES
// ==========================================

const dateKey = (value) => {
  if (!value) return "";

  const key = String(value).slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    return "";
  }

  const date = new Date(`${key}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10) === key
    ? key
    : "";
};

const todayKey = () => {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

const daysBetween = (from, to) => {
  return Math.round(
    (
      new Date(`${to}T00:00:00Z`).getTime() -
      new Date(`${from}T00:00:00Z`).getTime()
    ) / 86400000
  );
};

const formatDate = (value) => {
  const key = dateKey(value);

  if (!key) return "Not available";

  const [year, month, day] = key.split("-");

  return `${day}/${month}/${year}`;
};

const safeNumber = (value) => {
  if (value == null || value === "") return null;

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
};

// ==========================================
// GENERATE STOCK ALERTS
// ==========================================

const createStockAlerts = (medicines) => {
  const alerts = [];

  medicines.forEach((medicine) => {
    const quantity = safeNumber(
      medicine.current_quantity
    );

    if (quantity === null || quantity > 100) {
      return;
    }

    const critical = quantity <= 50;

    alerts.push({
      id: `stock-${medicine.medicine_id}-${
        critical ? "critical" : "low"
      }`,

      category: "stock",

      priority: critical
        ? "critical"
        : "warning",

      title: critical
        ? "Critical Stock"
        : "Low Stock",

      message:
        `${medicine.medicine_name} has ` +
        `${quantity} units remaining.`,

      reference: medicine.medicine_name,

      icon: critical
        ? "alert-circle-outline"
        : "cube-outline",

      route: "MedicineDetails",

      params: { medicine },
    });
  });

  return alerts;
};

// ==========================================
// LIMITED CONCURRENT REQUESTS
// ==========================================

const mapWithConcurrency = async (
  items,
  limit,
  handler
) => {
  const results = new Array(items.length);

  let index = 0;

  const worker = async () => {
    while (index < items.length) {
      const current = index++;

      try {
        results[current] = {
          success: true,
          data: await handler(items[current]),
        };
      } catch (error) {
        results[current] = {
          success: false,
          error: error.message,
        };
      }
    }
  };

  await Promise.all(
    Array.from(
      {
        length: Math.min(limit, items.length),
      },
      worker
    )
  );

  return results;
};

// ==========================================
// GROUP STOCK RECORDS BY BATCH
// ==========================================

const groupBatches = (stocks) => {
  const batches = new Map();

  stocks.forEach((stock) => {
    if (stock.batch_id == null) return;

    const key = String(stock.batch_id);

    if (!batches.has(key)) {
      batches.set(key, {
        batch_id: stock.batch_id,
        batch_number: stock.batch_number,
        expiry_date: stock.expiry_date,
        quantity: 0,
        locations: new Set(),
      });
    }

    const batch = batches.get(key);

    const quantity = safeNumber(
      stock.current_quantity
    );

    if (quantity !== null) {
      batch.quantity += quantity;
    }

    if (stock.location_name) {
      batch.locations.add(stock.location_name);
    }
  });

  return Array.from(batches.values());
};

// ==========================================
// GENERATE BATCH EXPIRY ALERTS
// ==========================================

const createBatchAlerts = (
  medicine,
  stocks
) => {
  const alerts = [];
  const today = todayKey();

  const batches = groupBatches(stocks);

  batches.forEach((batch) => {
    // Ignore batches with no remaining stock.

    if (batch.quantity <= 0) return;

    const expiry = dateKey(batch.expiry_date);

    if (!expiry) {
      alerts.push({
        id:
          `missing-expiry-${medicine.medicine_id}` +
          `-${batch.batch_id}`,

        category: "expiry",
        priority: "warning",
        title: "Missing Expiry Date",

        message:
          `${medicine.medicine_name} • Batch ` +
          `${batch.batch_number || batch.batch_id} ` +
          "has stock but no valid expiry date.",

        reference: medicine.medicine_name,
        icon: "help-circle-outline",

        route: "MedicineDetails",
        params: { medicine },
      });

      return;
    }

    const days = daysBetween(today, expiry);

    if (days > EXPIRY_WARNING_DAYS) {
      return;
    }

    const expired = days < 0;

    const batchName =
      batch.batch_number || batch.batch_id;

    const locations = Array.from(
      batch.locations
    ).join(", ");

    const expiryMessage = expired
      ? `expired ${Math.abs(days)} day(s) ago`
      : days === 0
        ? "expires today"
        : `expires in ${days} day(s)`;

    alerts.push({
      id:
        `expiry-${medicine.medicine_id}` +
        `-${batch.batch_id}-${expiry}` +
        `-${expired ? "expired" : "soon"}`,

      category: "expiry",

      priority:
        expired || days === 0
          ? "critical"
          : "warning",

      title: expired
        ? "Expired Medicine Batch"
        : days === 0
          ? "Batch Expires Today"
          : "Expiring Soon",

      message:
        `${medicine.medicine_name} • ` +
        `Batch ${batchName} ${expiryMessage}.`,

      reference: medicine.medicine_name,

      detail:
        `${batch.quantity} units remaining` +
        (locations ? ` • ${locations}` : ""),

      date: expiry,

      icon: expired
        ? "calendar-clear-outline"
        : "calendar-outline",

      route: "MedicineDetails",

      params: { medicine },

      batch: {
        ...batch,
        locations: Array.from(batch.locations),
      },
    });
  });

  return alerts;
};

// ==========================================
// GENERATE OVERDUE ORDER ALERTS
// ==========================================

const createOrderAlerts = (orders) => {
  const today = todayKey();
  const alerts = [];

  const openStatuses = new Set([
    "pending",
    "approved",
    "ordered",
    "partially received",
    "delayed",
  ]);

  orders.forEach((order) => {
    const status = String(
      order.order_status || order.status || ""
    )
      .trim()
      .toLowerCase()
      .replace(/[_-]/g, " ");

    if (!openStatuses.has(status)) {
      return;
    }

    const expected = dateKey(
      order.expected_delivery
    );

    if (!expected || expected >= today) {
      return;
    }

    const ordered = safeNumber(
      order.total_quantity
    );

    const received = safeNumber(
      order.total_quantity_received
    );

    if (
      ordered !== null &&
      received !== null &&
      ordered > 0 &&
      received >= ordered
    ) {
      return;
    }

    const daysOverdue = daysBetween(
      expected,
      today
    );

    alerts.push({
      id:
        `order-${order.purchase_order_id}` +
        `-overdue-${expected}`,

      category: "orders",
      priority: "warning",

      title: "Overdue Purchase Order",

      message:
        `${order.order_number || "Purchase order"} ` +
        `is ${daysOverdue} day(s) overdue.`,

      reference: order.order_number,

      detail:
        order.supplier_name ||
        "Supplier unavailable",

      date: expected,

      icon: "car-outline",

      route: "OrderDetails",

      params: {
        orderId: order.purchase_order_id,
        order,
      },
    });
  });

  return alerts;
};

// ==========================================
// LOAD ALL INVENTORY ALERTS
// ==========================================

export const getInventoryAlerts = async () => {
  const alerts = [];
  const warnings = [];

  const [medicineResult, orderResult] =
    await Promise.allSettled([
      getMedicines(),
      getOrders(),
    ]);

  let successfulSources = 0;

  // MEDICINES AND BATCHES

  if (
    medicineResult.status === "fulfilled" &&
    Array.isArray(medicineResult.value)
  ) {
    successfulSources++;

    const medicines = medicineResult.value;

    alerts.push(
      ...createStockAlerts(medicines)
    );

    // Maximum of five simultaneous batch requests.

    const results = await mapWithConcurrency(
      medicines,
      5,
      async (medicine) => {
        const response = await getMedicineStock(
          medicine.medicine_id
        );

        if (!Array.isArray(response?.stocks)) {
          throw new Error(
            "Invalid stock response."
          );
        }

        return createBatchAlerts(
          medicine,
          response.stocks
        );
      }
    );

    let failedBatchRequests = 0;

    results.forEach((result) => {
      if (result.success) {
        alerts.push(...result.data);
      } else {
        failedBatchRequests++;
      }
    });

    if (failedBatchRequests > 0) {
      warnings.push(
        `Batch information could not be checked ` +
        `for ${failedBatchRequests} medicine(s).`
      );
    }

  } else {
    warnings.push(
      "Medicine stock and expiry alerts could not be loaded."
    );
  }

  // PURCHASE ORDERS

  if (
    orderResult.status === "fulfilled" &&
    Array.isArray(orderResult.value)
  ) {
    successfulSources++;

    alerts.push(
      ...createOrderAlerts(orderResult.value)
    );

  } else {
    warnings.push(
      "Purchase order alerts could not be loaded."
    );
  }

  if (successfulSources === 0) {
    throw new Error(
      "Unable to retrieve inventory notifications."
    );
  }

  // REMOVE DUPLICATES

  const uniqueAlerts = Array.from(
    new Map(
      alerts.map((alert) => [alert.id, alert])
    ).values()
  );

  // CRITICAL ALERTS FIRST

  uniqueAlerts.sort((a, b) => {
    const priority = {
      critical: 0,
      warning: 1,
      info: 2,
    };

    return (
      priority[a.priority] -
      priority[b.priority] ||
      String(a.date || "9999-12-31")
        .localeCompare(
          String(b.date || "9999-12-31")
        )
    );
  });

  return {
    alerts: uniqueAlerts,
    warnings,
    checkedAt: new Date().toISOString(),
  };
};

// ==========================================
// USER-SPECIFIC STORAGE
// ==========================================

const getStorageKey = (user) => {
  const userId =
    user?.user_id ??
    user?.userId ??
    user?.id ??
    user?.email;

  if (userId == null) {
    throw new Error(
      "Unable to identify the current user."
    );
  }

  const safeId = Array.from(
    String(userId)
  )
    .map((character) =>
      character.codePointAt(0).toString(16)
    )
    .join("_");

  return `ims_alerts_read_${safeId}`;
};

// ==========================================
// LOAD READ NOTIFICATIONS
// ==========================================

export const getReadNotificationIds = async (
  user
) => {
  const value = await SecureStore.getItemAsync(
    getStorageKey(user)
  );

  if (!value) return [];

  try {
    const ids = JSON.parse(value);

    return Array.isArray(ids)
      ? ids.filter((id) => typeof id === "string")
      : [];

  } catch {
    return [];
  }
};

// ==========================================
// SAVE READ NOTIFICATIONS
// ==========================================

export const saveReadNotificationIds = async (
  user,
  ids
) => {
  const uniqueIds = Array.from(new Set(ids));

  await SecureStore.setItemAsync(
    getStorageKey(user),
    JSON.stringify(uniqueIds)
  );
};

export { formatDate };
