import { useMemo } from "react";

import { getMedicines } from "../api/api";

import { useSync } from "../context/SyncContext";

import useRefreshableData from "./useRefreshableData";

import {
    getMedicineStatistics,
    getMedicineCategories
} from "../utils/medicineUtils";

export default function useLiveInventory() {
    const { syncVersion } = useSync();

    const result = useRefreshableData({
        loader: getMedicines,
        refreshVersion: syncVersion,
        requiresOnline: true
    });

    const medicines = useMemo(
        () => Array.isArray(result.data)
            ? result.data
            : [],
        [result.data]
    );

    const statistics = useMemo(
        () => getMedicineStatistics(medicines),
        [medicines]
    );

    const categories = useMemo(
        () => getMedicineCategories(medicines),
        [medicines]
    );

    return {
        ...result,
        medicines,
        statistics,
        categories
    };
}