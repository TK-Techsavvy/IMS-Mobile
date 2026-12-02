
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import {
  File,
  Paths,
} from "expo-file-system";

import {
  generateReport,
  getOrders,
} from "../api/api";

import {
  reportNumber,
  formatCell,
  formatDate,
  escapeHtml,
  escapeCsv,
} from "../utils/reportUtils";

// ==========================================
// REPORT HELPERS
// ==========================================

const metric = (
  label,
  value,
  type = "number"
) => ({
  label,
  value,
  type,
});

const column = (
  key,
  label,
  type = "text"
) => ({
  key,
  label,
  type,
});

const chartItem = (
  label,
  value,
  color = "#0876C9"
) => ({
  label,
  value: reportNumber(value),
  color,
});

const requireRows = (value) => {
  if (!Array.isArray(value)) {
    throw new Error(
      "Unexpected report data structure."
    );
  }

  return value;
};

const medicineColumns = [
  column("medicine_name", "Medicine"),
  column("category_name", "Category"),
  column("quantity", "Units", "number"),
  column("status", "Status"),
  column("unit_price", "Unit Price", "currency"),
  column(
    "inventory_value",
    "Recorded Value",
    "currency"
  ),
];

// ==========================================
// INVENTORY VALUE
// ==========================================

const inventoryReport = (data) => ({
  metrics: [
    metric("Total Medicines", data.totalMedicines),
    metric("Total Units", data.totalUnits),
    metric(
      "Inventory Value",
      data.inventoryValue,
      "currency"
    ),
    metric("Critical Stock", data.criticalStock),
    metric("Low Stock", data.lowStock),
    metric("Normal Stock", data.normalStock),
  ],

  chartTitle: "Stock Distribution",
  chartType: "number",

  chart: [
    chartItem(
      "Normal",
      data.normalStock,
      "#059669"
    ),
    chartItem(
      "Low",
      data.lowStock,
      "#D97706"
    ),
    chartItem(
      "Critical",
      data.criticalStock,
      "#DC2626"
    ),
  ],

  columns: medicineColumns,
  rows: requireRows(data.medicines),

  note:
    "Current snapshot using medicines.quantity " +
    "multiplied by recorded unit_price. " +
    "This is not necessarily the accounting cost " +
    "or realisable value of inventory.",
});

// ==========================================
// LOW STOCK
// ==========================================

const lowStockReport = (data) => ({
  metrics: [
    metric(
      "Requires Attention",
      data.totalLowStock
    ),
    metric("Critical Stock", data.criticalCount),
    metric("Low Stock", data.lowCount),
  ],

  chartTitle: "Replenishment Requirements",
  chartType: "number",

  chart: [
    chartItem(
      "Critical",
      data.criticalCount,
      "#DC2626"
    ),
    chartItem(
      "Low",
      data.lowCount,
      "#D97706"
    ),
  ],

  columns: medicineColumns,
  rows: requireRows(data.medicines),

  note:
    "Current medicine records. Critical: 0–50 units. " +
    "Low: 51–100 units. Uses medicines.quantity.",
});

// ==========================================
// EXPIRY REPORT
// ==========================================

const expiryReport = (data) => {
  const expired = requireRows(data.expired);
  const within30 = requireRows(data.within30);
  const within90 = requireRows(data.within90);
  const safe = requireRows(data.safe);

  return {
    metrics: [
      metric("Expired Batches", expired.length),
      metric("Within 30 Days", within30.length),
      metric("31–90 Days", within90.length),
      metric("Safe Batches", safe.length),
      metric("Expired Units", data.expiredQuantity),
      metric("Expiring Units", data.expiringQuantity),
    ],

    chartTitle: "Batch Expiry Distribution",
    chartType: "number",

    chart: [
      chartItem(
        "Expired",
        expired.length,
        "#DC2626"
      ),
      chartItem(
        "Within 30 Days",
        within30.length,
        "#D97706"
      ),
      chartItem(
        "31–90 Days",
        within90.length,
        "#0876C9"
      ),
      chartItem(
        "Safe",
        safe.length,
        "#059669"
      ),
    ],

    columns: [
      column("medicine_name", "Medicine"),
      column("batch_number", "Batch"),
      column("expiry_date", "Expiry", "date"),
      column("quantity", "Units", "number"),
      column(
        "days_to_expiry",
        "Days Remaining",
        "number"
      ),
      column("status", "Status"),
    ],

    rows: requireRows(data.batches),

    note:
      "Current batch expiry snapshot. " +
      "Expiring units include batches expiring " +
      "within the next 90 days, as calculated " +
      "by the existing Reports API.",
  };
};

// ==========================================
// CATEGORY ANALYSIS
// ==========================================

const categoryReport = (data) => {
  const medicines = requireRows(data.medicines);
  const groups = new Map();

  medicines.forEach((medicine) => {
    const name =
      medicine.category_name ||
      "Uncategorised";

    const key =
      medicine.category_id == null
        ? "uncategorised"
        : String(medicine.category_id);

    if (!groups.has(key)) {
      groups.set(key, {
        category: name,
        medicines: 0,
        units: 0,
        value: 0,
      });
    }

    const group = groups.get(key);

    group.medicines += 1;

    group.units += reportNumber(
      medicine.quantity
    );

    group.value += reportNumber(
      medicine.inventory_value
    );
  });

  const rows = Array.from(
    groups.values()
  ).sort((a, b) => b.value - a.value);

  return {
    metrics: [
      metric("Categories", rows.length),
      metric("Medicines", data.totalMedicines),
      metric("Total Units", data.totalUnits),
      metric(
        "Recorded Value",
        data.inventoryValue,
        "currency"
      ),
    ],

    chartTitle: "Inventory Value by Category",
    chartType: "currency",

    chart: rows.map((row) =>
      chartItem(row.category, row.value)
    ),

    columns: [
      column("category", "Category"),
      column("medicines", "Medicines", "number"),
      column("units", "Units", "number"),
      column("value", "Value", "currency"),
    ],

    rows,

    note:
      "Current inventory valuation grouped by " +
      "medicine category. Uses recorded unit prices.",
  };
};

// ==========================================
// STOCK MOVEMENT
// ==========================================

const movementReport = (data) => {
  const rows = requireRows(data.movements);

  return {
    metrics: [
      metric(
        "Transactions",
        data.totalTransactions
      ),
      metric(
        "Sum of Recorded Quantities",
        data.totalUnits
      ),
      metric("Movement Types", rows.length),
    ],

    chartTitle: "Recorded Quantity by Movement Type",
    chartType: "number",

    chart: rows.map((row) =>
      chartItem(
        row.transaction_type,
        row.units,
        reportNumber(row.units) < 0
          ? "#DC2626"
          : "#0876C9"
      )
    ),

    columns: [
      column(
        "transaction_type",
        "Movement Type"
      ),
      column(
        "transactions",
        "Transactions",
        "number"
      ),
      column("units", "Units", "number"),
      column("value", "Value", "currency"),
    ],

    rows,

    note:
      "Quantities and values retain their recorded " +
      "signs. The sum is not necessarily net physical " +
      "stock movement.",
  };
};

// ==========================================
// MONTHLY EXPENDITURE
// ==========================================

const expenditureReport = (data) => {
  const rows = requireRows(data.months);

  return {
    metrics: [
      metric(
        "Recorded Expenditure",
        data.totalExpenditure,
        "currency"
      ),
      metric("Purchase Orders", data.totalOrders),
      metric("Months", rows.length),
    ],

    chartTitle: "Monthly Procurement Value",
    chartType: "currency",

    chart: rows.map((row) =>
      chartItem(
        String(row.date || row.month)
          .slice(0, 7),
        row.expenditure
      )
    ),

    columns: [
      column("month", "Month"),
      column("date", "Period", "date"),
      column("orders", "Orders", "number"),
      column(
        "expenditure",
        "Expenditure",
        "currency"
      ),
    ],

    rows,

    note:
      "Recorded purchase order expenditure from " +
      "the Reports API. This is not a verified " +
      "cash payment or bank statement.",
  };
};

// ==========================================
// SUPPLIER PERFORMANCE
// ==========================================

const supplierReport = (data) => {
  const rows = requireRows(data.suppliers);

  const totalOrders = rows.reduce(
    (sum, row) =>
      sum + reportNumber(row.total_orders),
    0
  );

  const receivedOrders = rows.reduce(
    (sum, row) =>
      sum + reportNumber(row.received_orders),
    0
  );

  return {
    metrics: [
      metric("Suppliers", rows.length),
      metric("Total Orders", totalOrders),
      metric("Received Orders", receivedOrders),
      metric(
        "Completion Rate",
        totalOrders
          ? (receivedOrders / totalOrders) * 100
          : null,
        "percentage"
      ),
    ],

    chartTitle: "Supplier Order Completion Rate",
    chartType: "percentage",

    chart: rows
      .filter(
        (row) =>
          reportNumber(row.total_orders) > 0
      )
      .map((row) =>
        chartItem(
          row.supplier_name,
          row.performance_rate,
          "#059669"
        )
      ),

    columns: [
      column("supplier_name", "Supplier"),
      column("total_orders", "Orders", "number"),
      column(
        "received_orders",
        "Received",
        "number"
      ),
      column(
        "pending_orders",
        "Pending",
        "number"
      ),
      column(
        "cancelled_orders",
        "Cancelled",
        "number"
      ),
      column(
        "total_order_value",
        "Order Value",
        "currency"
      ),
      column(
        "performance_rate",
        "Completion Rate",
        "percentage"
      ),
    ],

    rows,

    note:
      "Performance measures received orders divided " +
      "by total orders. It does not measure " +
      "on-time delivery or product quality.",
  };
};

// ==========================================
// PURCHASE ORDER ANALYSIS
// ==========================================

const purchaseOrderReport = async (
  startDate,
  endDate
) => {
  const orders = requireRows(
    await getOrders()
  );

  const rows = orders.filter((order) => {
    const date = String(
      order.order_date || ""
    ).slice(0, 10);

    return (
      date >= startDate &&
      date <= endDate
    );
  });

  const groups = new Map();

  rows.forEach((order) => {
    const status = String(
      order.order_status || "Unknown"
    ).trim().toLowerCase();

    groups.set(
      status,
      (groups.get(status) || 0) + 1
    );
  });

  const totalValue = rows.reduce(
    (sum, order) =>
      sum + reportNumber(order.total_amount),
    0
  );

  return {
    metrics: [
      metric("Total Orders", rows.length),
      metric(
        "Recorded Order Value",
        totalValue,
        "currency"
      ),
      metric(
        "Pending Orders",
        groups.get("pending") || 0
      ),
      metric(
        "Cancelled Orders",
        groups.get("cancelled") || 0
      ),
    ],

    chartTitle: "Purchase Orders by Status",
    chartType: "number",

    chart: Array.from(
      groups.entries()
    ).map(([status, count]) =>
      chartItem(status, count)
    ),

    columns: [
      column("order_number", "Order"),
      column("supplier_name", "Supplier"),
      column("order_date", "Date", "date"),
      column(
        "expected_delivery",
        "Expected Delivery",
        "date"
      ),
      column("order_status", "Status"),
      column(
        "total_amount",
        "Order Value",
        "currency"
      ),
    ],

    rows,

    note:
      "Filtered by order creation date. Total value " +
      "includes all recorded statuses, including " +
      "cancelled orders. Statuses reflect the current " +
      "state of each order.",
  };
};

// ==========================================
// STOCK LOSS
// ==========================================

const stockLossReport = (data) => ({
  metrics: [
    metric("Damaged Units", data.damagedUnits),
    metric("Expired Units", data.expiredUnits),
    metric("Lost Units", data.lossUnits),
    metric("Total Loss Units", data.totalLossUnits),
    metric(
      "Recorded Loss Value",
      data.totalLossValue,
      "currency"
    ),
  ],

  chartTitle: "Recorded Stock Loss",
  chartType: "number",

  chart: [
    chartItem(
      "Damaged",
      data.damagedUnits,
      "#D97706"
    ),
    chartItem(
      "Expired",
      data.expiredUnits,
      "#DC2626"
    ),
    chartItem(
      "Lost",
      data.lossUnits,
      "#7C3AED"
    ),
  ],

  columns: [
    column("transaction_type", "Loss Type"),
    column(
      "transactions",
      "Transactions",
      "number"
    ),
    column("units", "Units", "number"),
    column("value", "Value", "currency"),
  ],

  rows: requireRows(data.transactions),

  note:
    "Based on recorded stock-loss transactions. " +
    "This is not the same as all currently expired stock.",
});

// ==========================================
// RETURNS ANALYSIS
// ==========================================

const returnsReport = (data) => {
  const rows = requireRows(data.returns);

  return {
    metrics: [
      metric(
        "Return Transactions",
        data.totalTransactions
      ),
      metric("Returned Units", data.totalUnits),
      metric(
        "Recorded Return Value",
        data.totalValue,
        "currency"
      ),
    ],

    chartTitle: "Recorded Returns by Type",
    chartType: "number",

    chart: rows.map((row) =>
      chartItem(
        row.transaction_type || "Return",
        row.units,
        "#D97706"
      )
    ),

    columns: [
      column("transaction_type", "Return Type"),
      column(
        "transactions",
        "Transactions",
        "number"
      ),
      column("units", "Units", "number"),
      column("value", "Value", "currency"),
    ],

    rows,

    note:
      "Recorded return transactions during the " +
      "selected period. Values are not verified refunds.",
  };
};

// ==========================================
// LOAD AND NORMALISE REPORT
// ==========================================

export const loadReport = async (
  definition,
  startDate,
  endDate
) => {
  let report;

  if (definition.id === "orders") {
    report = await purchaseOrderReport(
      startDate,
      endDate
    );

  } else {
    const reportType =
      definition.id === "categories"
        ? "Inventory Value"
        : definition.title;

    const data = await generateReport(
      reportType,
      startDate,
      endDate
    );

    switch (definition.id) {
      case "inventory":
        report = inventoryReport(data);
        break;

      case "low-stock":
        report = lowStockReport(data);
        break;

      case "expiry":
        report = expiryReport(data);
        break;

      case "categories":
        report = categoryReport(data);
        break;

      case "movement":
        report = movementReport(data);
        break;

      case "expenditure":
        report = expenditureReport(data);
        break;

      case "suppliers":
        report = supplierReport(data);
        break;

      case "loss":
        report = stockLossReport(data);
        break;

      case "returns":
        report = returnsReport(data);
        break;

      default:
        throw new Error(
          "Unsupported report type."
        );
    }
  }

  return {
    ...report,
    title: definition.title,
    snapshot: Boolean(definition.snapshot),
    startDate,
    endDate,
    generatedAt: new Date().toISOString(),
  };
};

// ==========================================
// EXPORT HELPERS
// ==========================================

const getFileName = (report) => {
  const name = report.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");

  const timestamp = Date.now();

  return `IMS_${name}_${timestamp}`;
};

const ensureSharingAvailable = async () => {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error(
      "File sharing is not available on this device."
    );
  }
};

const getPeriodLabel = (report) =>
  report.snapshot
    ? "Current inventory snapshot"
    : `${formatDate(report.startDate)} – ${
        formatDate(report.endDate)
      }`;

// ==========================================
// PDF EXPORT
// ==========================================

export const exportReportPdf = async (
  report
) => {
  await ensureSharingAvailable();

  const metrics = report.metrics
    .map(
      (item) => `
        <div class="metric">
          <div class="label">
            ${escapeHtml(item.label)}
          </div>
          <div class="value">
            ${escapeHtml(
              formatCell(item.value, item.type)
            )}
          </div>
        </div>
      `
    )
    .join("");

  const headers = report.columns
    .map(
      (item) =>
        `<th>${escapeHtml(item.label)}</th>`
    )
    .join("");

  const rows = report.rows
    .map(
      (row) => `
        <tr>
          ${report.columns
            .map(
              (item) => `
                <td>
                  ${escapeHtml(
                    formatCell(
                      row[item.key],
                      item.type
                    )
                  )}
                </td>
              `
            )
            .join("")}
        </tr>
      `
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />

        <style>
          @page {
            size: A4 landscape;
            margin: 30px;
          }

          body {
            font-family: Arial, sans-serif;
            color: #172B4D;
            font-size: 11px;
          }

          .header {
            background: #063B70;
            color: white;
            padding: 24px;
            border-radius: 8px;
          }

          h1 {
            margin: 0;
            font-size: 26px;
          }

          h2 {
            color: #063B70;
            font-size: 19px;
          }

          .metrics {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin: 20px 0;
          }

          .metric {
            border: 1px solid #E2E8F0;
            padding: 14px;
            min-width: 130px;
            border-radius: 6px;
          }

          .label {
            color: #64748B;
            font-size: 10px;
          }

          .value {
            font-size: 19px;
            font-weight: bold;
            margin-top: 8px;
          }

          table {
            border-collapse: collapse;
            width: 100%;
            table-layout: auto;
          }

          thead {
            display: table-header-group;
          }

          tr {
            page-break-inside: avoid;
          }

          th {
            background: #063B70;
            color: white;
            text-align: left;
            padding: 9px;
          }

          td {
            border: 1px solid #E2E8F0;
            padding: 8px;
            overflow-wrap: anywhere;
          }

          tr:nth-child(even) {
            background: #F3F6FC;
          }

          .note {
            background: #F3F6FC;
            padding: 12px;
            margin: 18px 0;
            line-height: 1.6;
          }

          .footer {
            color: #64748B;
            margin-top: 24px;
            border-top: 1px solid #E2E8F0;
            padding-top: 10px;
          }
        </style>
      </head>

      <body>
        <div class="header">
          <h1>IMS Mobile</h1>
          <p>Medical Inventory Management System</p>
        </div>

        <h2>${escapeHtml(report.title)}</h2>

        <p>
          Reporting period:
          ${escapeHtml(getPeriodLabel(report))}
        </p>

        <p>
          Generated:
          ${escapeHtml(
            new Date(report.generatedAt)
              .toLocaleString("en-ZA")
          )}
        </p>

        <div class="metrics">
          ${metrics}
        </div>

        <div class="note">
          ${escapeHtml(report.note)}
        </div>

        <h2>Detailed Records</h2>

        <p>
          Total records: ${report.rows.length}
        </p>

        <table>
          <thead>
            <tr>${headers}</tr>
          </thead>

          <tbody>
            ${
              rows ||
              `<tr>
                <td colspan="${report.columns.length}">
                  No records available.
                </td>
              </tr>`
            }
          </tbody>
        </table>

        <div class="footer">
          Confidential — Internal business use.
          Generated by IMS Mobile.
        </div>
      </body>
    </html>
  `;

  const result = await Print.printToFileAsync({
    html,
    width: 842,
    height: 595,
  });

  const source = new File(result.uri);

  const destination = new File(
    Paths.cache,
    `${getFileName(report)}.pdf`
  );

  source.move(destination);

  await Sharing.shareAsync(destination.uri, {
    mimeType: "application/pdf",
    dialogTitle: "Share IMS PDF Report",
    UTI: "com.adobe.pdf",
  });
};

// ==========================================
// CSV EXPORT
// ==========================================

export const exportReportCsv = async (
  report
) => {
  await ensureSharingAvailable();

  const header = report.columns
    .map((item) => escapeCsv(item.label))
    .join(",");

  const rows = report.rows.map((row) =>
    report.columns
      .map((item) => {
        const value = row[item.key];

        if (
          value != null &&
          value !== "" &&
          [
            "number",
            "currency",
            "percentage",
          ].includes(item.type)
        ) {
          return escapeCsv(
            reportNumber(value)
          );
        }

        return escapeCsv(value);
      })
      .join(",")
  );

  const csv =
    "\uFEFF" +
    [header, ...rows].join("\r\n");

  const file = new File(
    Paths.cache,
    `${getFileName(report)}.csv`
  );

  file.create();
  file.write(csv);

  await Sharing.shareAsync(file.uri, {
    mimeType: "text/csv",
    dialogTitle: "Share IMS CSV Report",
    UTI: "public.comma-separated-values-text",
  });
};
