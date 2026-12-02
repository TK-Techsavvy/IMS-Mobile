
import React, {
  useState,
  useMemo,
} from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import {
  useNotifications,
} from "../context/NotificationContext";

import {
  formatDate,
} from "../services/notificationService";

import { COLORS } from "../theme/colors";

// ==========================================
// NOTIFICATION FILTERS
// ==========================================

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "critical", label: "Critical" },
  { value: "warning", label: "Warnings" },
  { value: "stock", label: "Stock" },
  { value: "expiry", label: "Expiry" },
  { value: "orders", label: "Orders" },
  { value: "read", label: "Read" },
];

// ==========================================
// PRIORITY CONFIGURATION
// ==========================================

const getPriorityConfig = (priority) => {
  if (priority === "critical") {
    return {
      color: COLORS.red,
      background: COLORS.redLight,
      label: "Critical",
    };
  }

  if (priority === "warning") {
    return {
      color: COLORS.orange,
      background: COLORS.orangeLight,
      label: "Warning",
    };
  }

  return {
    color: COLORS.blue,
    background: COLORS.blueLight,
    label: "Information",
  };
};

// ==========================================
// STATISTICS CARD COMPONENT
// ==========================================

const StatCard = ({
  label,
  value,
  icon,
  color,
  background,
  onPress,
}) => (
  <TouchableOpacity
    style={styles.statCard}
    activeOpacity={0.8}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${value} ${label} notifications`}
  >
    <View
      style={[
        styles.statIcon,
        { backgroundColor: background },
      ]}
    >
      <Ionicons
        name={icon}
        size={23}
        color={color}
      />
    </View>

    <Text
      style={[
        styles.statValue,
        { color },
      ]}
    >
      {value}
    </Text>

    <Text style={styles.statLabel}>
      {label}
    </Text>
  </TouchableOpacity>
);

// ==========================================
// NOTIFICATIONS SCREEN
// ==========================================

export default function NotificationsScreen({
  navigation,
}) {
  const {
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
  } = useNotifications();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications.filter((item) => {
      const searchableText = [
        item.title,
        item.message,
        item.reference,
        item.detail,
        item.priority,
        item.category,
        item.batch?.batch_number,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchableText.includes(query);

      let matchesFilter = true;

      switch (filter) {
        case "unread":
          matchesFilter = !item.isRead;
          break;

        case "read":
          matchesFilter = item.isRead;
          break;

        case "critical":
        case "warning":
          matchesFilter =
            item.priority === filter;
          break;

        case "stock":
        case "expiry":
        case "orders":
          matchesFilter =
            item.category === filter;
          break;

        default:
          matchesFilter = true;
      }

      return matchesSearch && matchesFilter;
    });
  }, [notifications, search, filter]);

  // ========================================
  // RESET FILTERS
  // ========================================

  const resetFilters = () => {
    setSearch("");
    setFilter("all");
  };

  // ========================================
  // OPEN NOTIFICATION
  // ========================================

  const openNotification = (item) => {
    markAsRead(item.id);

    // Display exact affected batch information.

    if (item.batch) {
      Alert.alert(
        item.title,
        [
          item.message,
          "",
          `Batch: ${
            item.batch.batch_number ||
            item.batch.batch_id
          }`,
          `Remaining stock: ${
            item.batch.quantity
          } units`,
          `Expiry date: ${
            formatDate(item.batch.expiry_date)
          }`,
          `Location: ${
            item.batch.locations?.join(", ") ||
            "Not available"
          }`,
        ].join("\n"),
        [
          {
            text: "Close",
            style: "cancel",
          },
          {
            text: "View Medicine",
            onPress: () => {
              navigation.navigate(
                "MedicineDetails",
                item.params
              );
            },
          },
        ]
      );

      return;
    }

    // Navigate to the affected record.

    if (item.route) {
      navigation.navigate(
        item.route,
        item.params
      );
    } else {
      Alert.alert(
        item.title,
        item.message
      );
    }
  };

  // ========================================
  // MARK ALL NOTIFICATIONS AS READ
  // ========================================

  const confirmMarkAllAsRead = () => {
    if (!storageReady || unreadCount === 0) {
      return;
    }

    Alert.alert(
      "Mark All as Read",
      "Are you sure you want to mark all notifications as read?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Mark All",
          onPress: markAllAsRead,
        },
      ]
    );
  };

  // ========================================
  // NOTIFICATION OPTIONS
  // ========================================

  const showOptions = () => {
    if (!storageReady) {
      Alert.alert(
        "Please Wait",
        "Notification preferences are still loading."
      );

      return;
    }

    Alert.alert(
      "Notification Options",
      "Manage your inventory notifications.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Mark All Unread",
          onPress: markAllAsUnread,
        },
        {
          text: "Mark All Read",
          onPress: confirmMarkAllAsRead,
        },
      ]
    );
  };

  // ========================================
  // RENDER NOTIFICATION
  // ========================================

  const renderNotification = ({ item }) => {
    const config = getPriorityConfig(
      item.priority
    );

    return (
      <View
        style={[
          styles.notificationCard,
          !item.isRead && styles.unreadCard,
        ]}
      >
        <TouchableOpacity
          style={styles.notificationBody}
          activeOpacity={0.8}
          onPress={() => openNotification(item)}
          accessibilityRole="button"
        >
          {/* NOTIFICATION ICON */}

          <View
            style={[
              styles.notificationIcon,
              {
                backgroundColor:
                  config.background,
              },
            ]}
          >
            <Ionicons
              name={
                item.icon ||
                "notifications-outline"
              }
              size={25}
              color={config.color}
            />
          </View>

          {/* NOTIFICATION CONTENT */}

          <View style={styles.notificationContent}>
            <View style={styles.titleRow}>
              <Text
                style={styles.notificationTitle}
              >
                {item.title}
              </Text>

              {!item.isRead && (
                <View style={styles.unreadDot} />
              )}
            </View>

            <Text style={styles.notificationMessage}>
              {item.message}
            </Text>

            {!!item.detail && (
              <Text style={styles.detailText}>
                {item.detail}
              </Text>
            )}

            <View style={styles.metaRow}>
              <View
                style={[
                  styles.priorityBadge,
                  {
                    backgroundColor:
                      config.background,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.priorityText,
                    { color: config.color },
                  ]}
                >
                  {config.label}
                </Text>
              </View>

              {!!item.date && (
                <View style={styles.dateContainer}>
                  <Ionicons
                    name="calendar-outline"
                    size={13}
                    color={COLORS.muted}
                  />

                  <Text style={styles.dateText}>
                    {formatDate(item.date)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <Ionicons
            name="chevron-forward-outline"
            size={19}
            color={COLORS.muted}
          />
        </TouchableOpacity>

        {/* NOTIFICATION ACTIONS */}

        <View style={styles.cardFooter}>
          <TouchableOpacity
            style={[
              styles.readButton,
              !storageReady && { opacity: 0.5 },
            ]}
            disabled={!storageReady}
            onPress={() => {
              if (item.isRead) {
                markAsUnread(item.id);
              } else {
                markAsRead(item.id);
              }
            }}
          >
            <Ionicons
              name={
                item.isRead
                  ? "mail-unread-outline"
                  : "checkmark-done-outline"
              }
              size={17}
              color={COLORS.blue}
            />

            <Text style={styles.actionText}>
              {item.isRead
                ? "Mark as unread"
                : "Mark as read"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openNotification(item)}
          >
            <Text style={styles.actionText}>
              View Details
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ========================================
  // SCREEN INTERFACE
  // ========================================

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back-outline"
              size={25}
              color={COLORS.white}
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Notifications
          </Text>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={refreshNotifications}
              disabled={refreshing}
              accessibilityLabel="Refresh notifications"
            >
              {refreshing ? (
                <ActivityIndicator
                  size="small"
                  color={COLORS.white}
                />
              ) : (
                <Ionicons
                  name="refresh-outline"
                  size={24}
                  color={COLORS.white}
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerButton}
              onPress={showOptions}
              accessibilityLabel="Notification options"
            >
              <Ionicons
                name="ellipsis-vertical"
                size={22}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.headerSubtitle}>
          Inventory alerts and reminders
        </Text>
      </View>

      {/* LOADING STATE */}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={COLORS.blue}
          />

          <Text style={styles.loadingTitle}>
            Checking Inventory
          </Text>

          <Text style={styles.message}>
            Checking stock levels, medicine batches
            and purchase orders...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          refreshing={refreshing}
          onRefresh={refreshNotifications}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}

          ListHeaderComponent={
            <>
              {/* NOTIFICATION STATISTICS */}

              <View style={styles.statsRow}>
                <StatCard
                  label="Unread"
                  value={unreadCount}
                  icon="notifications-outline"
                  color={COLORS.blue}
                  background={COLORS.blueLight}
                  onPress={() =>
                    setFilter("unread")
                  }
                />

                <StatCard
                  label="Critical"
                  value={criticalCount}
                  icon="alert-circle-outline"
                  color={COLORS.red}
                  background={COLORS.redLight}
                  onPress={() =>
                    setFilter("critical")
                  }
                />

                <StatCard
                  label="Warnings"
                  value={warningCount}
                  icon="warning-outline"
                  color={COLORS.orange}
                  background={COLORS.orangeLight}
                  onPress={() =>
                    setFilter("warning")
                  }
                />
              </View>

              {/* LAST UPDATED */}

              <View style={styles.syncRow}>
                <Ionicons
                  name="time-outline"
                  size={15}
                  color={COLORS.muted}
                />

                <Text style={styles.syncText}>
                  {checkedAt
                    ? `Last checked: ${
                        new Date(checkedAt)
                          .toLocaleString("en-ZA")
                      }`
                    : "Inventory check unavailable"}
                </Text>
              </View>

              {/* NETWORK ERROR */}

              {!!error && (
                <View style={styles.errorBanner}>
                  <Ionicons
                    name="cloud-offline-outline"
                    size={25}
                    color={COLORS.red}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.errorTitle}>
                      Unable to Refresh
                    </Text>

                    <Text style={styles.errorMessage}>
                      {error}
                    </Text>

                    <Text style={styles.errorMessage}>
                      Previously loaded notifications
                      may be outdated.
                    </Text>

                    <TouchableOpacity
                      onPress={refreshNotifications}
                    >
                      <Text style={styles.retryText}>
                        Try Again
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* INCOMPLETE INVENTORY CHECK */}

              {warnings.length > 0 && (
                <View style={styles.warningBanner}>
                  <Ionicons
                    name="warning-outline"
                    size={24}
                    color={COLORS.orange}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.warningTitle}>
                      Incomplete Inventory Check
                    </Text>

                    {warnings.map((warning, index) => (
                      <Text
                        key={index}
                        style={styles.warningText}
                      >
                        {warning}
                      </Text>
                    ))}
                  </View>
                </View>
              )}

              {/* STORAGE ERROR */}

              {!!storageError && (
                <View style={styles.warningBanner}>
                  <Ionicons
                    name="save-outline"
                    size={23}
                    color={COLORS.orange}
                  />

                  <Text style={styles.warningText}>
                    {storageError}
                  </Text>
                </View>
              )}

              {/* SECTION TITLE */}

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Inventory Alerts
                </Text>

                <TouchableOpacity
                  onPress={confirmMarkAllAsRead}
                  disabled={
                    unreadCount === 0 ||
                    !storageReady
                  }
                >
                  <Text
                    style={[
                      styles.markAllText,
                      (
                        unreadCount === 0 ||
                        !storageReady
                      ) && {
                        color: COLORS.muted,
                      },
                    ]}
                  >
                    Mark all as read
                  </Text>
                </TouchableOpacity>
              </View>

              {/* SEARCH INPUT */}

              <View style={styles.searchBox}>
                <Ionicons
                  name="search-outline"
                  size={22}
                  color={COLORS.muted}
                />

                <TextInput
                  style={styles.searchInput}
                  placeholder="Search notifications..."
                  placeholderTextColor={COLORS.muted}
                  value={search}
                  onChangeText={setSearch}
                  autoCorrect={false}
                  accessibilityLabel="Search notifications"
                />

                {!!search && (
                  <TouchableOpacity
                    onPress={() => setSearch("")}
                    accessibilityLabel="Clear search"
                  >
                    <Ionicons
                      name="close-circle"
                      size={21}
                      color={COLORS.muted}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* FILTER BUTTONS */}

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filters}
              >
                {FILTERS.map((item) => (
                  <TouchableOpacity
                    key={item.value}
                    style={[
                      styles.filterButton,
                      filter === item.value &&
                        styles.activeFilter,
                    ]}
                    onPress={() =>
                      setFilter(item.value)
                    }
                    accessibilityRole="button"
                    accessibilityState={{
                      selected:
                        filter === item.value,
                    }}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        filter === item.value &&
                          styles.activeFilterText,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* RESULTS COUNT */}

              <View style={styles.resultsRow}>
                <Text style={styles.resultsText}>
                  {filteredNotifications.length}
                  {" of "}
                  {notifications.length}
                  {" notifications"}
                </Text>

                {(search || filter !== "all") && (
                  <TouchableOpacity
                    onPress={resetFilters}
                  >
                    <Text style={styles.actionText}>
                      Reset Filters
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
          }

          // ==================================
          // EMPTY STATE
          // ==================================

          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name={
                    error || warnings.length > 0
                      ? "alert-circle-outline"
                      : "notifications-off-outline"
                  }
                  size={45}
                  color={COLORS.blue}
                />
              </View>

              <Text style={styles.emptyTitle}>
                {error || warnings.length > 0
                  ? "Inventory Check Incomplete"
                  : "No Notifications Found"}
              </Text>

              <Text style={styles.message}>
                {error || warnings.length > 0
                  ? "Some inventory information could not be checked. Please refresh."
                  : notifications.length === 0
                    ? "No alerts were identified in the available inventory records."
                    : "No notifications match your search or selected filters."}
              </Text>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => {
                  resetFilters();
                  refreshNotifications();
                }}
              >
                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color={COLORS.white}
                />

                <Text style={styles.buttonText}>
                  Refresh Notifications
                </Text>
              </TouchableOpacity>
            </View>
          }

          // ==================================
          // FOOTER
          // ==================================

          ListFooterComponent={
            <View style={styles.footer}>
              <Ionicons
                name="information-circle-outline"
                size={21}
                color={COLORS.blue}
              />

              <Text style={styles.footerText}>
                Marking notifications as read does
                not resolve the underlying stock,
                expiry or delivery problem.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 20,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerButton: {
    minWidth: 36,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "700",
    textAlign: "center",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  headerSubtitle: {
    color: "#DCEBFA",
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },

  content: {
    padding: 16,
    paddingBottom: 35,
    flexGrow: 1,
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
    paddingHorizontal: 5,
    alignItems: "center",
    elevation: 2,
  },

  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  statValue: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: 10,
  },

  statLabel: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },

  syncRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginVertical: 16,
  },

  syncText: {
    fontSize: 11,
    color: COLORS.muted,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    marginBottom: 15,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
  },

  markAllText: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: "600",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    minHeight: 50,
    marginBottom: 14,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    marginLeft: 10,
    paddingVertical: 10,
  },

  filters: {
    gap: 8,
    paddingBottom: 16,
  },

  filterButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  activeFilter: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },

  activeFilterText: {
    color: COLORS.white,
  },

  resultsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  resultsText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  notificationCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
    elevation: 1,
  },

  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.blue,
  },

  notificationBody: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },

  notificationIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  notificationContent: {
    flex: 1,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  notificationTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.text,
  },

  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.blue,
  },

  notificationMessage: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.text,
    marginTop: 6,
  },

  detailText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 11,
  },

  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  priorityText: {
    fontSize: 10,
    fontWeight: "700",
  },

  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  dateText: {
    fontSize: 11,
    color: COLORS.muted,
  },

  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 14,
    paddingTop: 12,
  },

  readButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.blue,
  },

  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.redLight,
    borderRadius: 12,
    padding: 14,
    marginBottom: 15,
  },

  errorTitle: {
    color: COLORS.red,
    fontWeight: "700",
    fontSize: 13,
  },

  errorMessage: {
    color: COLORS.red,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  retryText: {
    color: COLORS.red,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 9,
  },

  warningBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.orangeLight,
    borderRadius: 12,
    padding: 14,
    marginBottom: 15,
  },

  warningTitle: {
    color: COLORS.orange,
    fontSize: 13,
    fontWeight: "700",
  },

  warningText: {
    flexShrink: 1,
    color: COLORS.orange,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },

  loadingTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 18,
  },

  message: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },

  empty: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 15,
  },

  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.blueLight,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 20,
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.blue,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 20,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.blueLight,
    padding: 14,
    borderRadius: 12,
    marginTop: 12,
  },

  footerText: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 11,
    lineHeight: 18,
  },
});
