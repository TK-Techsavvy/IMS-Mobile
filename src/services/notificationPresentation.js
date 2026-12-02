export function presentNotification(
    alert,
    {
        t,
        locale = "en-ZA",
        formatCalendarDate
    }
) {
    const number = value =>
        new Intl.NumberFormat(locale).format(
            Number(value) || 0
        );

    const medicine = alert.params?.medicine;
    const order = alert.params?.order;

    const medicineName =
        medicine?.medicine_name ||
        alert.reference ||
        t("medicines");

    const result = { ...alert };

    if (alert.category === "stock") {
        result.title = t(
            alert.priority === "critical"
                ? "criticalStock"
                : "lowStock"
        );

        const quantity = medicine?.current_quantity;

        if (
            quantity != null &&
            quantity !== "" &&
            Number.isFinite(Number(quantity))
        ) {
            result.message = t("remainingUnits", {
                medicine: medicineName,
                quantity: number(quantity)
            });
        }

        return result;
    }

    if (alert.category === "expiry") {
        if (
            String(alert.id).startsWith("missing-expiry-")
        ) {
            result.title = t("missingExpiry");

            result.message = t(
                "missingExpiryMessage",
                {
                    medicine: medicineName
                }
            );

            return result;
        }

        const expired =
            String(alert.id).endsWith("-expired");

        result.title = t(
            expired
                ? "expiredBatch"
                : alert.priority === "critical"
                    ? "expiresToday"
                    : "expiringSoon"
        );

        result.message = t(
            "batchExpiryMessage",
            {
                medicine: medicineName,
                batch:
                    alert.batch?.batch_number ||
                    alert.batch?.batch_id ||
                    "—",
                date: formatCalendarDate(
                    alert.date
                )
            }
        );

        if (alert.batch) {
            result.detail = [
                `${number(alert.batch.quantity)} ${t("units")}`,
                ...(alert.batch.locations || [])
            ].join(" • ");
        }

        return result;
    }

    if (alert.category === "orders") {
        result.title = t("overdueOrder");

        result.message = t(
            "overdueOrderMessage",
            {
                order:
                    order?.order_number ||
                    alert.reference ||
                    "—",
                date: formatCalendarDate(
                    alert.date
                )
            }
        );

        result.detail =
            order?.supplier_name ||
            alert.detail;

        return result;
    }

    return result;
}