import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import {
    File,
    Paths
} from "expo-file-system";

import {
    escapeHtml,
    escapeCsv
} from "../utils/reportUtils";

import {
    presentReport,
    formatReportValue
} from "./reportPresentation";

const html = escapeHtml;

async function ensureSharing() {
    const available =
        await Sharing.isAvailableAsync();

    if (!available) {
        throw new Error(
            "File sharing is not available."
        );
    }
}

function fileName(extension) {
    return `IMS-Report-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${extension}`;
}

export async function exportPreferredPdf(
    originalReport,
    preferences
) {
    await ensureSharing();

    const report = presentReport(
        originalReport,
        preferences
    );

    const {
        t,
        formatCalendarDate,
        formatDateTime
    } = preferences;

    const period = report.snapshot
        ? t("currentSnapshot")
        : [
            formatCalendarDate(report.startDate),
            formatCalendarDate(report.endDate)
        ].join(" — ");

    const metrics = report.metrics.map(item => `
        <div class="metric">
            <div>${html(item.label)}</div>
            <strong>
                ${html(
                    formatReportValue(
                        item.value,
                        item.type,
                        preferences
                    )
                )}
            </strong>
        </div>
    `).join("");

    const headers = report.columns.map(column => `
        <th>${html(column.label)}</th>
    `).join("");

    const rows = report.rows.map(row => `
        <tr>
            ${report.columns.map(column => `
                <td>
                    ${html(
                        formatReportValue(
                            row[column.key],
                            column.type,
                            preferences
                        )
                    )}
                </td>
            `).join("")}
        </tr>
    `).join("");

    const document = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">

            <style>
                @page {
                    margin: 24px;
                }

                body {
                    font-family: Arial, sans-serif;
                    color: #172B4D;
                    font-size: 11px;
                }

                .header {
                    background: #063B70;
                    color: white;
                    padding: 20px;
                    border-radius: 8px;
                }

                .metrics {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin: 20px 0;
                }

                .metric {
                    background: #F3F6FC;
                    border: 1px solid #E2E8F0;
                    padding: 14px;
                    min-width: 130px;
                    border-radius: 7px;
                }

                .metric strong {
                    display: block;
                    font-size: 19px;
                    margin-top: 8px;
                }

                table {
                    border-collapse: collapse;
                    width: 100%;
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
                    padding: 8px;
                    border: 1px solid #E2E8F0;
                    overflow-wrap: anywhere;
                }

                tr:nth-child(even) {
                    background: #F3F6FC;
                }

                .note {
                    padding: 12px;
                    background: #F3F6FC;
                    margin: 16px 0;
                }

                .footer {
                    margin-top: 25px;
                    color: #64748B;
                    border-top: 1px solid #E2E8F0;
                    padding-top: 12px;
                }
            </style>
        </head>

        <body>
            <div class="header">
                <h1>IMS Mobile</h1>
                <p>${html(report.title)}</p>
            </div>

            <p>
                ${html(t("reportingPeriod"))}:
                ${html(period)}
            </p>

            <p>
                ${html(t("generatedAt"))}:
                ${html(
                    formatDateTime(report.generatedAt)
                )}
            </p>

            <div class="metrics">
                ${metrics}
            </div>

            <div class="note">
                ${html(report.note)}
            </div>

            <h2>
                ${html(t("detailedRecords"))}
            </h2>

            <p>
                ${html(t("totalRecords"))}:
                ${report.rows.length}
            </p>

            <table>
                <thead>
                    <tr>${headers}</tr>
                </thead>

                <tbody>
                    ${rows || `
                        <tr>
                            <td colspan="${report.columns.length}">
                                ${html(t("noRecords"))}
                            </td>
                        </tr>
                    `}
                </tbody>
            </table>

            <div class="footer">
                ${html(t("confidential"))}
                <p>IMS Mobile</p>
            </div>
        </body>
        </html>
    `;

    const result =
        await Print.printToFileAsync({
            html: document,
            width: 842,
            height: 595
        });

    const source = new File(result.uri);

    const destination = new File(
        Paths.cache,
        fileName("pdf")
    );

    source.move(destination);

    await Sharing.shareAsync(
        destination.uri,
        {
            mimeType: "application/pdf",
            dialogTitle: t("exportPdf"),
            UTI: "com.adobe.pdf"
        }
    );
}

export async function exportPreferredCsv(
    originalReport,
    preferences
) {
    await ensureSharing();

    const report = presentReport(
        originalReport,
        preferences
    );

    const header = report.columns
        .map(column => escapeCsv(column.label))
        .join(",");

    const rows = report.rows.map(row =>
        report.columns.map(column => {
            const value = row[column.key];

            if (value == null || value === "") {
                return escapeCsv("");
            }

            if (
                ["number", "currency", "percentage"]
                    .includes(column.type)
            ) {
                const number = Number(value);

                return escapeCsv(
                    Number.isFinite(number)
                        ? number
                        : ""
                );
            }

            // Preserve machine-readable dates.
            if (column.type === "date") {
                return escapeCsv(
                    String(value).slice(0, 10)
                );
            }

            return escapeCsv(value);
        }).join(",")
    );

    const content =
        "\uFEFF" +
        [header, ...rows].join("\r\n");

    const file = new File(
        Paths.cache,
        fileName("csv")
    );

    file.create();
    file.write(content);

    await Sharing.shareAsync(
        file.uri,
        {
            mimeType: "text/csv",
            dialogTitle: preferences.t("exportCsv"),
            UTI: "public.comma-separated-values-text"
        }
    );
}