import { getDashboardData } from "../api/api";

import { useSync } from "../context/SyncContext";

import useRefreshableData from "./useRefreshableData";

export default function useDashboardData() {
    const { syncVersion } = useSync();

    const result = useRefreshableData({
        loader: getDashboardData,
        refreshVersion: syncVersion,
        requiresOnline: true
    });

    return {
        ...result,
        dashboardData: result.data
    };
}