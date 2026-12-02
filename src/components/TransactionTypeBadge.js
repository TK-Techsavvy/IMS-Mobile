import React from "react";

import useAppTheme from "../hooks/useAppTheme";

import {
    ThemedBadge
} from "./ThemedUI";

import {
    normaliseTransactionType,
    getTransactionType
} from "../utils/transactionUtils";

export function getTransactionPresentation(type) {
    const normalised =
        normaliseTransactionType(type);

    const config =
        getTransactionType(type);

    if (
        normalised === "sales" ||
        normalised === "stock out sales"
    ) {
        return {
            key: "stockOutSales",
            type: "warning",
            icon: "arrow-up-outline"
        };
    }

    if (normalised === "stock in") {
        return {
            key: "stockIn",
            type: "success",
            icon: "arrow-down-outline"
        };
    }

    if (normalised === "stock out") {
        return {
            key: "stockOut",
            type: "warning",
            icon: "arrow-up-outline"
        };
    }

    if (normalised === "return") {
        return {
            key: "return",
            type: "info",
            icon: "return-down-back-outline"
        };
    }

    if (normalised === "adjustment") {
        return {
            key: "adjustment",
            type: "info",
            icon: "swap-horizontal-outline"
        };
    }

    return {
        rawLabel: type,
        key: "unknown",
        type:
            config.direction === "in"
                ? "success"
                : config.direction === "out"
                    ? "warning"
                    : "neutral",
        icon: config.icon
    };
}

export default function TransactionTypeBadge({
    type
}) {
    const { t } = useAppTheme();

    const config =
        getTransactionPresentation(type);

    return (
        <ThemedBadge
            label={
                config.rawLabel ||
                t(config.key)
            }
            type={config.type}
            icon={config.icon}
        />
    );
}