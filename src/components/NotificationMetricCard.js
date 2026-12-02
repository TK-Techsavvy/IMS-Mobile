import React from "react";

import ResponsiveGrid from "./ResponsiveGrid";

import DashboardMetricCard from
    "./DashboardMetricCard";

import {
    usePreferences
} from "../context/PreferencesContext";

export default function NotificationMetricCard({
    unreadCount,
    criticalCount,
    warningCount,
    onSelect
}) {
    const { t } = usePreferences();

    const metrics = [
        {
            key: "unread",
            title: t("unread"),
            value: unreadCount,
            icon: "notifications-outline",
            type: "info"
        },
        {
            key: "critical",
            title: t("critical"),
            value: criticalCount,
            icon: "alert-circle-outline",
            type: "danger"
        },
        {
            key: "warning",
            title: t("warning"),
            value: warningCount,
            icon: "warning-outline",
            type: "warning"
        }
    ];

    return (
        <ResponsiveGrid
            columns={2}
            maxColumns={3}
        >
            {metrics.map(item => (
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