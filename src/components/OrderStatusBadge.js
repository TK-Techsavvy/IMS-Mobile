import React from "react";

import useAppTheme from "../hooks/useAppTheme";

import {
    ThemedBadge
} from "./ThemedUI";

import {
    normaliseStatus
} from "../utils/orderUtils";

export const ORDER_STATUS_CONFIG = {
    pending: {
        key: "pending",
        type: "warning",
        icon: "time-outline"
    },
    approved: {
        key: "approved",
        type: "info",
        icon: "checkmark-circle-outline"
    },
    ordered: {
        key: "ordered",
        type: "info",
        icon: "clipboard-outline"
    },
    delivered: {
        key: "delivered",
        type: "success",
        icon: "checkmark-done-outline"
    },
    received: {
        key: "received",
        type: "success",
        icon: "checkmark-done-outline"
    },
    "partially received": {
        key: "partiallyReceived",
        type: "info",
        icon: "cube-outline"
    },
    delayed: {
        key: "delayed",
        type: "danger",
        icon: "alert-circle-outline"
    },
    cancelled: {
        key: "cancelled",
        type: "neutral",
        icon: "close-circle-outline"
    },
    returned: {
        key: "returned",
        type: "warning",
        icon: "return-down-back-outline"
    }
};

export default function OrderStatusBadge({
    status
}) {
    const { t } = useAppTheme();

    const config =
        ORDER_STATUS_CONFIG[
            normaliseStatus(status)
        ];

    return (
        <ThemedBadge
            label={
                config
                    ? t(config.key)
                    : status || t("unknown")
            }
            type={config?.type || "neutral"}
            icon={
                config?.icon ||
                "help-circle-outline"
            }
        />
    );
}