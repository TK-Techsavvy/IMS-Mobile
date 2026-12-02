import { useCallback } from "react";

import { useSync } from "../context/SyncContext";

import useRefreshableData from "./useRefreshableData";

import {
    getLiveMedicine
} from "../services/medicineDataService";

export default function useLiveMedicine(medicineId) {
    const { syncVersion } = useSync();

    const id = Number(medicineId);

    const validId =
        Number.isSafeInteger(id) && id > 0;

    const loader = useCallback(
        () => getLiveMedicine(id),
        [id]
    );

    const result = useRefreshableData({
        loader,
        refreshVersion: `${id}:${syncVersion}`,
        enabled: validId,
        requiresOnline: true
    });

    const medicine =
        Number(result.data?.medicine_id) === id
            ? result.data
            : null;

    const removed =
        result.error?.code === "NOT_FOUND";

    return {
        ...result,
        medicine: removed ? null : medicine,
        removed,
        validId
    };
}