import React from "react";

import ResponsiveGrid from "./ResponsiveGrid";

import DashboardMetricCard from
    "./DashboardMetricCard";

import {
    usePreferences
} from "../context/PreferencesContext";

export default function InventorySummary({
    total,
    normal,
    low,
    critical,
    onSelect
}) {
    const { t } = usePreferences();

    const items = [
        {
            key: "all",
            title: t("totalMedicines"),
            value: total,
            icon: "medical-outline",
            type: "info"
        },
        {
            key: "normal",
            title: t("normal"),
            value: normal,
            icon: "checkmark-circle-outline",
            type: "success"
        },
        {
            key: "low",
            title: t("low"),
            value: low,
            icon: "warning-outline",
            type: "warning"
        },
        {
            key: "critical",
            title: t("critical"),
            value: critical,
            icon: "alert-circle-outline",
            type: "danger"
        }
    ];

    return (
        <ResponsiveGrid
            columns={2}
            maxColumns={4}
            gap={12}
        >
            {items.map(item => (
                <DashboardMetricCard
                    key={item.key}
                    title={item.title}
                    value={item.value}
                    icon={item.icon}
                    type={item.type}
                    onPress={
                        typeof onSelect === "function"
                            ? () => onSelect(item.key)
                            : undefined
                    }
                />
            ))}
        </ResponsiveGrid>
    );
}