const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC = path.join(ROOT, "src");

const errors = [];
const warnings = [];
const passed = [];

function pass(message) {
    passed.push(message);
    console.log(`[PASS] ${message}`);
}

function fail(message) {
    errors.push(message);
    console.log(`[FAIL] ${message}`);
}

function warn(message) {
    warnings.push(message);
    console.log(`[WARN] ${message}`);
}

function section(title) {
    console.log("\n" + "=".repeat(60));
    console.log(title);
    console.log("=".repeat(60));
}

function exists(relativePath) {
    return fs.existsSync(
        path.join(ROOT, relativePath)
    );
}

function read(relativePath) {
    return fs.readFileSync(
        path.join(ROOT, relativePath),
        "utf8"
    );
}

function walk(directory) {
    if (!fs.existsSync(directory)) {
        return [];
    }

    return fs.readdirSync(directory, {
        withFileTypes: true
    }).flatMap(entry => {
        const fullPath = path.join(
            directory,
            entry.name
        );

        return entry.isDirectory()
            ? walk(fullPath)
            : [fullPath];
    });
}

function relative(file) {
    return path.relative(ROOT, file);
}

// ==========================================
// REQUIRED PRODUCTION SCREENS
// ==========================================

const requiredScreens = [
    "LoginScreen.js",
    "DashboardScreen.js",
    "MedicinesScreen.js",
    "MedicineDetailsScreen.js",
    "OfflineInventoryScreen.js",
    "OfflineMedicineDetailsScreen.js",
    "SuppliersScreen.js",
    "SupplierDetailsScreen.js",
    "OrdersScreen.js",
    "OrderDetailsScreen.js",
    "TransactionsScreen.js",
    "TransactionDetailsScreen.js",
    "NotificationsScreen.js",
    "ReportsScreen.js",
    "ReportDetailsScreen.js",
    "SettingsScreen.js",
    "ProfileScreen.js",
    "ChangePasswordScreen.js",
    "NotificationSettingsScreen.js",
    "LanguageScreen.js",
    "AppearanceScreen.js",
    "DateFormatScreen.js",
    "TimeZoneScreen.js",
    "BarcodeScannerScreen.js",
    "BarcodeResultsScreen.js",
    "SessionTimeoutScreen.js",
    "ConnectionDetailsScreen.js",
    "SyncDetailsScreen.js",
    "SecureStorageScreen.js",
    "AboutScreen.js"
];

section("1. Production screens");

requiredScreens.forEach(file => {
    const target = `src/screens/${file}`;

    exists(target)
        ? pass(target)
        : fail(`Missing ${target}`);
});

// ==========================================
// REQUIRED DESIGN COMPONENTS
// ==========================================

const requiredComponents = [
    "DesignCard.js",
    "DesignButton.js",
    "DesignSection.js",
    "DesignStatusBadge.js",
    "ResponsiveScreen.js",
    "ResponsiveGrid.js",
    "AccessibleIconButton.js",
    "AccessibleInput.js",
    "AccessibleSwitch.js",
    "Skeleton.js",
    "SkeletonLayouts.js",
    "FeedbackState.js",
    "InlineFeedback.js",
    "ProgressIndicator.js",
    "DataState.js",
    "DashboardMetricCard.js",
    "InventorySummary.js",
    "StockHealthCard.js",
    "MedicineCard.js",
    "InventoryFilterBar.js",
    "SupplierCard.js",
    "RecordStatistics.js",
    "OperationalRecordCard.js",
    "RecordListScreen.js",
    "RecordDetailsScreen.js",
    "SettingsUI.js",
    "NotificationMetricCard.js",
    "NotificationAlertCard.js",
    "ReportOptionCard.js",
    "ReportExportPanel.js"
];

section("2. Design system components");

requiredComponents.forEach(file => {
    const target = `src/components/${file}`;

    exists(target)
        ? pass(target)
        : fail(`Missing ${target}`);
});

// ==========================================
// SECURITY AND DATA SERVICES
// ==========================================

const requiredServices = [
    "src/api/api.js",
    "src/security/inventoryEncryption.js",
    "src/database/inventoryCache.js",
    "src/services/sessionService.js",
    "src/services/inactivityService.js",
    "src/services/networkService.js",
    "src/services/offlineInventoryService.js",
    "src/services/inventoryOperationService.js",
    "src/services/inventoryEvents.js",
    "src/services/secureStorageService.js",
    "src/services/syncService.js",
    "src/services/lifecycleService.js",
    "src/services/reportService.js",
    "src/services/notificationService.js",
    "src/context/SessionContext.js",
    "src/context/SyncContext.js",
    "src/context/NetworkContext.js",
    "src/context/PreferencesContext.js",
    "src/context/NotificationContext.js"
];

section("3. Security and data infrastructure");

requiredServices.forEach(file => {
    exists(file)
        ? pass(file)
        : fail(`Missing ${file}`);
});

// ==========================================
// SOURCE FILES
// ==========================================

const sourceFiles = walk(SRC).filter(
    file => /\.(js|jsx|ts|tsx)$/.test(file)
);

if (exists("App.js")) {
    sourceFiles.push(
        path.join(ROOT, "App.js")
    );
}

// ==========================================
// LOCAL IMPORT VALIDATION
// ==========================================

function resolveImport(file, target) {
    const base = path.resolve(
        path.dirname(file),
        target
    );

    const candidates = [
        base,
        `${base}.js`,
        `${base}.jsx`,
        `${base}.ts`,
        `${base}.tsx`,
        `${base}.json`,
        `${base}.android.js`,
        `${base}.native.js`,
        path.join(base, "index.js"),
        path.join(base, "index.jsx"),
        path.join(base, "index.ts")
    ];

    return candidates.some(candidate => {
        try {
            return fs.statSync(candidate).isFile();
        } catch {
            return false;
        }
    });
}

section("4. Local import validation");

let importCount = 0;
let unresolvedImports = 0;

sourceFiles.forEach(file => {
    const content = fs.readFileSync(
        file,
        "utf8"
    );

    const patterns = [
        /\bfrom\s*["']([^"']+)["']/g,
        /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g,
        /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
        /\bimport\s*["']([^"']+)["']/g
    ];

    patterns.forEach(pattern => {
        for (const match of content.matchAll(pattern)) {
            const target = match[1];

            if (!target.startsWith(".")) {
                continue;
            }

            importCount++;

            if (!resolveImport(file, target)) {
                unresolvedImports++;

                fail(
                    `${relative(file)} cannot resolve ${target}`
                );
            }
        }
    });
});

if (unresolvedImports === 0) {
    pass(
        `${importCount} local import references resolved`
    );
}

// ==========================================
// THEME CONSISTENCY
// ==========================================

section("5. Theme consistency");

sourceFiles.forEach(file => {
    const content = fs.readFileSync(
        file,
        "utf8"
    );

    if (
        file.includes(`${path.sep}screens${path.sep}`) &&
        /\bCOLORS\s*\./.test(content)
    ) {
        warn(
            `${relative(file)} uses the legacy static COLORS palette`
        );
    }
});

// ==========================================
// COMPONENT INTEGRATION
// ==========================================

section("6. Production component integration");

const integrations = {
    "DashboardScreen.js": [
        "InventorySummary",
        "StockHealthCard"
    ],

    "MedicinesScreen.js": [
        "MedicineCard",
        "InventoryFilterBar"
    ],

    "MedicineDetailsScreen.js": [
        "useLiveMedicine"
    ],

    "OfflineInventoryScreen.js": [
        "useCachedInventory",
        "InventoryFilterBar"
    ],

    "SuppliersScreen.js": [
        "SupplierCard"
    ],

    "OrdersScreen.js": [
        "RecordListScreen"
    ],

    "TransactionsScreen.js": [
        "RecordListScreen"
    ],

    "NotificationsScreen.js": [
        "NotificationMetricCard",
        "NotificationAlertCard"
    ],

    "ReportsScreen.js": [
        "ReportOptionCard"
    ],

    "ReportDetailsScreen.js": [
        "ReportExportPanel"
    ],

    "SettingsScreen.js": [
        "ConnectionStatusCard",
        "OfflineInventoryCard",
        "SynchronisationCard",
        "SecureStorageCard"
    ]
};

Object.entries(integrations).forEach(
    ([screen, components]) => {
        const target = `src/screens/${screen}`;

        if (!exists(target)) {
            return;
        }

        const content = read(target);

        components.forEach(component => {
            const pattern = new RegExp(
                `\\b${component}\\b`
            );

            if (pattern.test(content)) {
                pass(`${screen}: references ${component}`);
            } else {
                warn(
                    `${screen}: integration of ${component} not detected`
                );
            }
        });
    }
);

// ==========================================
// LOCALISATION
// ==========================================

section("7. Localisation");

const requiredTranslations = [
    "translations.js",
    "commonTranslations.js",
    "accountTranslations.js",
    "medicineTranslations.js",
    "supplierTranslations.js",
    "operationsTranslations.js",
    "analyticsTranslations.js",
    "accessibilityTranslations.js",
    "feedbackTranslations.js",
    "storageTranslations.js",
    "syncTranslations.js",
    "apiErrorTranslations.js"
];

requiredTranslations.forEach(file => {
    const target = `src/localization/${file}`;

    exists(target)
        ? pass(target)
        : fail(`Missing ${target}`);
});

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

section("8. Application configuration");

try {
    const config = JSON.parse(
        read("app.json")
    );

    const expo = config.expo || {};

    expo.name
        ? pass(`Application: ${expo.name}`)
        : fail("Application name missing");

    expo.version
        ? pass(`Version: ${expo.version}`)
        : fail("Application version missing");

    expo.android?.package
        ? pass(`Android package: ${expo.android.package}`)
        : fail("Android package missing");

    expo.userInterfaceStyle === "automatic"
        ? pass("Automatic system appearance configured")
        : warn("Review system appearance configuration");

} catch (error) {
    fail(`Invalid app.json: ${error.message}`);
}

// ==========================================
// PACKAGE DEPENDENCIES
// ==========================================

section("9. Package dependencies");

const requiredPackages = [
    "expo",
    "react",
    "react-native",
    "expo-secure-store",
    "expo-sqlite",
    "expo-crypto",
    "expo-camera",
    "expo-print",
    "expo-sharing",
    "expo-file-system",
    "expo-font",
    "@noble/ciphers",
    "@react-native-community/netinfo",
    "@react-navigation/native",
    "@react-navigation/native-stack",
    "react-native-safe-area-context",
    "react-native-screens",
    "@expo/vector-icons"
];

try {
    const pkg = JSON.parse(
        read("package.json")
    );

    const dependencies = {
        ...pkg.dependencies,
        ...pkg.devDependencies
    };

    requiredPackages.forEach(name => {
        dependencies[name]
            ? pass(`${name}: ${dependencies[name]}`)
            : fail(`Dependency not declared: ${name}`);
    });

} catch (error) {
    fail(`Invalid package.json: ${error.message}`);
}

// ==========================================
// DEVELOPMENT NETWORK CONFIGURATION
// ==========================================

section("10. Network configuration");

if (exists("src/api/api.js")) {
    const api = read("src/api/api.js");

    if (/http:\/\/192\.168\./.test(api)) {
        warn(
            "Private HTTP API address detected. " +
            "Suitable for controlled development only."
        );
    }

    if (/https:\/\//.test(api)) {
        pass("HTTPS reference detected; verify actual API URL");
    }
}

// ==========================================
// FINAL RESULTS
// ==========================================

section("PROJECT AUDIT RESULTS");

console.log(`Source files: ${sourceFiles.length}`);
console.log(`Passed:       ${passed.length}`);
console.log(`Warnings:     ${warnings.length}`);
console.log(`Failed:       ${errors.length}`);

if (errors.length > 0) {
    console.log("\nFAILED CHECKS:");

    errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
    });
}

if (warnings.length > 0) {
    console.log("\nITEMS REQUIRING REVIEW:");

    warnings.forEach((warning, index) => {
        console.log(`${index + 1}. ${warning}`);
    });
}

if (errors.length === 0) {
    console.log(
        "\nStatic audit passed. Runtime testing is still required."
    );
} else {
    console.log(
        "\nResolve failed checks before deployment."
    );
}

process.exitCode = errors.length > 0 ? 1 : 0;