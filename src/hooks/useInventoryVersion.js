
import {
    useState,
    useEffect
} from "react";

import {
    useSession
} from "../context/SessionContext";

import {
    getSessionUserId
} from "../services/sessionService";

import {
    getInventoryVersion,
    subscribeToInventoryEvents
} from "../services/inventoryEvents";

// ==========================================
// INVENTORY VERSION HOOK
// ==========================================

export default function useInventoryVersion() {
    const { user } = useSession();

    const userId = Number(
        getSessionUserId(user)
    );

    const validAccount =
        Number.isSafeInteger(userId) &&
        userId > 0;

    const [state, setState] = useState({
        userId: null,
        version: 0,
        event: null
    });

    useEffect(() => {
        if (!validAccount) {
            setState({
                userId: null,
                version: 0,
                event: null
            });

            return;
        }

        const unsubscribe =
            subscribeToInventoryEvents(
                event => {
                    if (
                        event.userId !== userId
                    ) {
                        return;
                    }

                    setState({
                        userId,

                        version:
                            event.version,

                        event
                    });
                }
            );

        setState({
            userId,

            version:
                getInventoryVersion(userId),

            event: null
        });

        return unsubscribe;

    }, [userId, validAccount]);

    if (
        !validAccount ||
        state.userId !== userId
    ) {
        return {
            version: 0,
            event: null
        };
    }

    return {
        version: state.version,
        event: state.event
    };
}
