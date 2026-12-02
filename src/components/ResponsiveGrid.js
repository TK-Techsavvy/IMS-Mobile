import React, {
    useState
} from "react";

import {
    View,
    StyleSheet
} from "react-native";

import useDesignSystem from
    "../hooks/useDesignSystem";

export default function ResponsiveGrid({
    children,

    columns,

    maxColumns = 4,

    minimumItemWidth = 145,

    gap = 12,

    style,

    itemStyle,

    testID
}) {
    const {
        responsive
    } = useDesignSystem();

    const [containerWidth, setContainerWidth] =
        useState(0);

    const safeGap =
        Number.isFinite(gap)
            ? Math.max(0, gap)
            : 12;

    const safeMinimum =
        Number.isFinite(minimumItemWidth)
            ? Math.max(1, minimumItemWidth)
            : 145;

    const availableWidth =
        containerWidth ||
        Math.max(
            1,
            responsive.width -
            responsive.screenPadding * 2
        );

    const fittingColumns = Math.max(
        1,
        Math.floor(
            (availableWidth + safeGap) /
            (safeMinimum + safeGap)
        )
    );

    const requestedColumns =
        Number.isFinite(columns)
            ? Math.max(1, Math.floor(columns))
            : responsive.cardColumns;

    const columnLimit =
        Number.isFinite(maxColumns)
            ? Math.max(1, Math.floor(maxColumns))
            : 4;

    const resolvedColumns =
        responsive.largeText ||
        responsive.isCompact
            ? 1
            : Math.min(
                requestedColumns,
                fittingColumns,
                columnLimit
            );

    const itemWidth = Math.max(
        0,
        Math.floor(
            (
                availableWidth -
                safeGap * (resolvedColumns - 1)
            ) / resolvedColumns
        )
    );

    const items =
        React.Children.toArray(children);

    return (
        <View
            testID={testID}

            onLayout={event => {
                const width =
                    event.nativeEvent.layout.width;

                setContainerWidth(previous =>
                    Math.abs(previous - width) > 0.5
                        ? width
                        : previous
                );
            }}

            style={[
                styles.grid,
                {
                    gap: safeGap
                },
                style
            ]}
        >
            {items.map((child, index) => (
                <View
                    key={child.key ?? index}

                    style={[
                        styles.item,
                        itemStyle,
                        {
                            width: itemWidth
                        }
                    ]}
                >
                    {child}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "stretch"
    },

    item: {
        minWidth: 0
    }
});