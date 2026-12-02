import React from "react";

import {
    View,
    StyleSheet
} from "react-native";

import Skeleton, {
    SkeletonGroup
} from "./Skeleton";

import DesignCard from "./DesignCard";

import ResponsiveGrid from "./ResponsiveGrid";

import useDesignSystem from
    "../hooks/useDesignSystem";

// ==========================================
// LIST ITEM SKELETON
// ==========================================

export function ListItemSkeleton() {
    return (
        <DesignCard>
            <View style={styles.listRow}>
                <Skeleton
                    width={46}
                    height={46}
                    radius={12}
                />

                <View style={styles.listContent}>
                    <Skeleton
                        width="82%"
                        height={15}
                    />

                    <Skeleton
                        width="62%"
                        height={11}
                    />

                    <Skeleton
                        width="40%"
                        height={11}
                    />
                </View>

                <Skeleton
                    width={44}
                    height={24}
                    radius={12}
                />
            </View>
        </DesignCard>
    );
}

// ==========================================
// LIST SCREEN SKELETON
// ==========================================

export function ListSkeleton({
    count = 5,
    showSearch = true
}) {
    const { t } = useDesignSystem();

    const safeCount =
        Number.isFinite(count)
            ? Math.min(
                20,
                Math.max(1, Math.floor(count))
            )
            : 5;

    return (
        <SkeletonGroup
            label={t("loadingRecords")}
            style={styles.container}
        >
            {showSearch && (
                <Skeleton
                    height={50}
                    radius={12}
                />
            )}

            {Array.from({
                length: safeCount
            }).map((_, index) => (
                <ListItemSkeleton
                    key={`list-skeleton-${index}`}
                />
            ))}
        </SkeletonGroup>
    );
}

// ==========================================
// METRIC CARD SKELETON
// ==========================================

export function MetricSkeleton() {
    return (
        <DesignCard>
            <View style={styles.metric}>
                <Skeleton
                    width={38}
                    height={38}
                    radius={11}
                />

                <Skeleton
                    width="80%"
                    height={12}
                />

                <Skeleton
                    width="55%"
                    height={29}
                />

                <Skeleton
                    width="65%"
                    height={10}
                />
            </View>
        </DesignCard>
    );
}

// ==========================================
// DASHBOARD SKELETON
// ==========================================

export function DashboardSkeleton() {
    const { t } = useDesignSystem();

    return (
        <SkeletonGroup
            label={t("loadingDashboard")}
            style={styles.container}
        >
            <DesignCard>
                <View style={styles.listRow}>
                    <Skeleton
                        width={54}
                        height={54}
                        radius={27}
                    />

                    <View style={styles.listContent}>
                        <Skeleton
                            width="75%"
                            height={20}
                        />

                        <Skeleton
                            width="90%"
                            height={13}
                        />
                    </View>
                </View>
            </DesignCard>

            <Skeleton
                width="45%"
                height={19}
            />

            <ResponsiveGrid columns={2}>
                {Array.from({
                    length: 4
                }).map((_, index) => (
                    <MetricSkeleton
                        key={`metric-${index}`}
                    />
                ))}
            </ResponsiveGrid>

            <Skeleton
                width="40%"
                height={19}
            />

            <ResponsiveGrid columns={2}>
                {Array.from({
                    length: 4
                }).map((_, index) => (
                    <DesignCard
                        key={`shortcut-${index}`}
                    >
                        <View style={styles.metric}>
                            <Skeleton
                                width={36}
                                height={36}
                                radius={10}
                            />

                            <Skeleton
                                width="85%"
                                height={13}
                            />
                        </View>
                    </DesignCard>
                ))}
            </ResponsiveGrid>

            <DesignCard>
                <View style={styles.container}>
                    <Skeleton
                        width="55%"
                        height={18}
                    />

                    <Skeleton
                        height={12}
                        radius={8}
                    />

                    <Skeleton
                        width="80%"
                        height={12}
                    />
                </View>
            </DesignCard>
        </SkeletonGroup>
    );
}

// ==========================================
// DETAILS SCREEN SKELETON
// ==========================================

export function DetailsSkeleton({
    rows = 6
}) {
    const { t } = useDesignSystem();

    const safeRows =
        Number.isFinite(rows)
            ? Math.min(
                20,
                Math.max(1, Math.floor(rows))
            )
            : 6;

    return (
        <SkeletonGroup
            label={t("loadingDetails")}
            style={styles.container}
        >
            <DesignCard>
                <View style={styles.metric}>
                    <Skeleton
                        width={60}
                        height={60}
                        radius={16}
                    />

                    <Skeleton
                        width="75%"
                        height={23}
                    />

                    <Skeleton
                        width="50%"
                        height={14}
                    />
                </View>
            </DesignCard>

            <DesignCard>
                <View style={styles.container}>
                    {Array.from({
                        length: safeRows
                    }).map((_, index) => (
                        <View
                            key={`detail-${index}`}
                            style={styles.detailRow}
                        >
                            <Skeleton
                                width="38%"
                                height={13}
                            />

                            <Skeleton
                                width="42%"
                                height={14}
                            />
                        </View>
                    ))}
                </View>
            </DesignCard>
        </SkeletonGroup>
    );
}

// ==========================================
// REPORT SKELETON
// ==========================================

export function ReportSkeleton() {
    const { t } = useDesignSystem();

    return (
        <SkeletonGroup
            label={t("loadingReport")}
            style={styles.container}
        >
            <ResponsiveGrid columns={2}>
                {Array.from({
                    length: 4
                }).map((_, index) => (
                    <MetricSkeleton
                        key={`report-${index}`}
                    />
                ))}
            </ResponsiveGrid>

            <DesignCard>
                <View style={styles.container}>
                    <Skeleton
                        width="55%"
                        height={18}
                    />

                    <View style={styles.chart}>
                        {[45, 80, 60, 95, 72, 50]
                            .map((height, index) => (
                                <View
                                    key={`bar-${index}`}
                                    style={styles.chartBar}
                                >
                                    <Skeleton
                                        height={`${height}%`}
                                        radius={5}
                                    />
                                </View>
                            ))}
                    </View>
                </View>
            </DesignCard>

            <DesignCard>
                <View style={styles.container}>
                    {Array.from({
                        length: 5
                    }).map((_, index) => (
                        <View
                            key={`report-row-${index}`}
                            style={styles.detailRow}
                        >
                            <Skeleton
                                width="40%"
                                height={13}
                            />

                            <Skeleton
                                width="30%"
                                height={13}
                            />
                        </View>
                    ))}
                </View>
            </DesignCard>
        </SkeletonGroup>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 14
    },

    listRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    listContent: {
        flex: 1,
        minWidth: 0,
        gap: 9
    },

    metric: {
        gap: 12
    },

    detailRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 35
    },

    chart: {
        height: 180,
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 12
    },

    chartBar: {
        flex: 1,
        height: "100%",
        justifyContent: "flex-end"
    }
});