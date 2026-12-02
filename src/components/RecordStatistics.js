import React from "react";

import ResponsiveGrid from "./ResponsiveGrid";

import DashboardMetricCard from
    "./DashboardMetricCard";

export default function RecordStatistics({
    statistics = [],
    onSelect
}) {
    if (
        !Array.isArray(statistics) ||
        statistics.length === 0
    ) {
        return null;
    }

    return (
        <ResponsiveGrid
            columns={2}
            maxColumns={4}
            gap={12}
        >
            {statistics.map((item, index) => (
                <DashboardMetricCard
                    key={item.key || index}

                    title={item.title || item.label}

                    value={
                        item.value ??
                        item.count ??
                        null
                    }

                    icon={
                        item.icon ||
                        "document-text-outline"
                    }

                    type={item.type || "info"}

                    description={item.description}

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