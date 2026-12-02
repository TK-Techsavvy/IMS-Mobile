
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import {
  getInventoryAlerts,
  getReadNotificationIds,
  saveReadNotificationIds,
} from "../services/notificationService";

const NotificationContext = createContext(null);

// ==========================================
// NOTIFICATION PROVIDER
// ==========================================

export function NotificationProvider({
  user,
  children,
}) {
  const [alerts, setAlerts] = useState([]);
  const [readIds, setReadIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");
  const [storageError, setStorageError] =
    useState("");

  const [warnings, setWarnings] = useState([]);
  const [checkedAt, setCheckedAt] =
    useState(null);

  const [storageReady, setStorageReady] =
    useState(false);

  const readIdsRef = useRef([]);
  const requestRunning = useRef(false);
  const saveQueue = useRef(Promise.resolve());

  // ========================================
  // LOAD SAVED READ STATUS
  // ========================================

  useEffect(() => {
    let active = true;

    const loadReadStatus = async () => {
      try {
        const ids =
          await getReadNotificationIds(user);

        if (active) {
          readIdsRef.current = ids;
          setReadIds(ids);
          setStorageReady(true);
        }

      } catch {
        if (active) {
          setStorageError(
            "Saved notification status could not be loaded."
          );

          setStorageReady(true);
        }
      }
    };

    loadReadStatus();

    return () => {
      active = false;
    };
  }, [user]);

  // ========================================
  // LOAD INVENTORY ALERTS
  // ========================================

  const refreshNotifications = useCallback(
    async () => {
      if (requestRunning.current) {
        return;
      }

      requestRunning.current = true;

      setRefreshing(true);
      setError("");

      try {
        const result = await getInventoryAlerts();

        setAlerts(result.alerts);
        setWarnings(result.warnings);
        setCheckedAt(result.checkedAt);

      } catch (err) {
        setError(
          err.message ||
          "Unable to load notifications."
        );

      } finally {
        requestRunning.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // ========================================
  // INITIAL LOAD AND AUTOMATIC REFRESH
  // ========================================

  useEffect(() => {
    refreshNotifications();

    // Refresh while the provider is mounted.
    // This is not a background push service.

    const interval = setInterval(
      refreshNotifications,
      120000
    );

    return () => clearInterval(interval);

  }, [refreshNotifications]);

  // ========================================
  // UPDATE READ STATUS
  // ========================================

  const updateReadIds = useCallback(
    (nextIds) => {
      const uniqueIds = Array.from(
        new Set(nextIds)
      );

      readIdsRef.current = uniqueIds;

      setReadIds(uniqueIds);
      setStorageError("");

      // Queue storage writes to prevent
      // overlapping read-status updates.

      saveQueue.current = saveQueue.current
        .catch(() => {})
        .then(() =>
          saveReadNotificationIds(
            user,
            uniqueIds
          )
        )
        .catch(() => {
          setStorageError(
            "Read status could not be saved. " +
            "Changes may be lost after restarting."
          );
        });
    },
    [user]
  );

  // ========================================
  // MARK ONE AS READ
  // ========================================

  const markAsRead = useCallback(
    (notificationId) => {
      if (!storageReady) return;

      updateReadIds([
        ...readIdsRef.current,
        notificationId,
      ]);
    },
    [storageReady, updateReadIds]
  );

  // ========================================
  // MARK ONE AS UNREAD
  // ========================================

  const markAsUnread = useCallback(
    (notificationId) => {
      if (!storageReady) return;

      updateReadIds(
        readIdsRef.current.filter(
          (id) => id !== notificationId
        )
      );
    },
    [storageReady, updateReadIds]
  );

  // ========================================
  // MARK ALL AS READ
  // ========================================

  const markAllAsRead = useCallback(() => {
    if (!storageReady) return;

    updateReadIds([
      ...readIdsRef.current,
      ...alerts.map((alert) => alert.id),
    ]);

  }, [alerts, storageReady, updateReadIds]);

  // ========================================
  // MARK ALL AS UNREAD
  // ========================================

  const markAllAsUnread = useCallback(() => {
    if (!storageReady) return;

    const currentIds = new Set(
      alerts.map((alert) => alert.id)
    );

    updateReadIds(
      readIdsRef.current.filter(
        (id) => !currentIds.has(id)
      )
    );

  }, [alerts, storageReady, updateReadIds]);

  // ========================================
  // NOTIFICATION STATISTICS
  // ========================================

  const notifications = useMemo(() => {
    const readSet = new Set(readIds);

    return alerts.map((alert) => ({
      ...alert,
      isRead: readSet.has(alert.id),
    }));

  }, [alerts, readIds]);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const criticalCount = notifications.filter(
    (notification) =>
      notification.priority === "critical"
  ).length;

  const warningCount = notifications.filter(
    (notification) =>
      notification.priority === "warning"
  ).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        criticalCount,
        warningCount,

        loading,
        refreshing,
        storageReady,

        error,
        storageError,
        warnings,
        checkedAt,

        refreshNotifications,
        markAsRead,
        markAsUnread,
        markAllAsRead,
        markAllAsUnread,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// ==========================================
// CUSTOM HOOK
// ==========================================

export const useNotifications = () => {
  const context = useContext(
    NotificationContext
  );

  if (!context) {
    throw new Error(
      "useNotifications must be used inside " +
      "NotificationProvider."
    );
  }

  return context;
};
