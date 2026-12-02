#!/usr/bin/env bash

echo "======================================"
echo "IMS MOBILE - PROJECT VERIFICATION"
echo "======================================"

passed=0
failed=0

check_file() {
    if [ -f "$1" ]; then
        echo "[PASS] $1"
        passed=$((passed + 1))
    else
        echo "[FAIL] Missing: $1"
        failed=$((failed + 1))
    fi
}

echo ""
echo "APPLICATION FILES"
echo "--------------------------------------"

check_file "App.js"
check_file "app.json"
check_file "package.json"

echo ""
echo "API"
echo "--------------------------------------"

check_file "src/api/api.js"

echo ""
echo "CONTEXTS"
echo "--------------------------------------"

check_file "src/context/PreferencesContext.js"
check_file "src/context/SessionContext.js"
check_file "src/context/InactivityContext.js"
check_file "src/context/NetworkContext.js"
check_file "src/context/NotificationContext.js"
check_file "src/context/SyncContext.js"

echo ""
echo "SECURITY AND STORAGE"
echo "--------------------------------------"

check_file "src/security/inventoryEncryption.js"
check_file "src/database/inventoryCache.js"
check_file "src/services/sessionService.js"
check_file "src/services/secureStorageService.js"
check_file "src/services/inactivityService.js"
check_file "src/services/offlineInventoryService.js"

echo ""
echo "SYNCHRONISATION"
echo "--------------------------------------"

check_file "src/services/syncService.js"
check_file "src/services/syncPreferencesService.js"
check_file "src/services/inventoryOperationService.js"
check_file "src/services/inventoryEvents.js"
check_file "src/services/notificationRefreshService.js"

echo ""
echo "LIFECYCLE"
echo "--------------------------------------"

check_file "src/services/lifecycleService.js"
check_file "src/hooks/useApplicationLifecycle.js"

echo ""
echo "REFRESH HOOKS"
echo "--------------------------------------"

check_file "src/hooks/useRefreshableData.js"
check_file "src/hooks/useInventoryVersion.js"
check_file "src/hooks/useLiveMedicine.js"
check_file "src/hooks/useLiveInventory.js"
check_file "src/hooks/useDashboardData.js"
check_file "src/hooks/useSecureInventory.js"
check_file "src/hooks/useCachedInventory.js"
check_file "src/hooks/useInventoryNotificationRefresh.js"

echo ""
echo "TRANSLATIONS"
echo "--------------------------------------"

check_file "src/localization/translations.js"
check_file "src/localization/syncTranslations.js"
check_file "src/localization/storageTranslations.js"
check_file "src/localization/inventoryOperationTranslations.js"
check_file "src/localization/syncReliabilityTranslations.js"
check_file "src/localization/apiErrorTranslations.js"
check_file "src/localization/dataConsistencyTranslations.js"
check_file "src/localization/lifecycleTranslations.js"

echo ""
echo "SCREENS"
echo "--------------------------------------"

check_file "src/screens/DashboardScreen.js"
check_file "src/screens/MedicinesScreen.js"
check_file "src/screens/MedicineDetailsScreen.js"
check_file "src/screens/OfflineInventoryScreen.js"
check_file "src/screens/OfflineMedicineDetailsScreen.js"
check_file "src/screens/SecureStorageScreen.js"
check_file "src/screens/SyncDetailsScreen.js"
check_file "src/screens/NotificationsScreen.js"
check_file "src/screens/SettingsScreen.js"

echo ""
echo "DEVELOPMENT DIAGNOSTICS"
echo "--------------------------------------"

check_file "src/utils/projectDiagnostics.js"
check_file "src/components/ProjectDiagnosticsPanel.js"

echo ""
echo "======================================"
echo "VERIFICATION SUMMARY"
echo "======================================"

echo "Passed: $passed"
echo "Failed: $failed"
echo "Total: $((passed + failed))"

if [ "$failed" -eq 0 ]; then
    echo "All listed project files exist."
    exit 0
else
    echo "Some required files are missing."
    exit 1
fi