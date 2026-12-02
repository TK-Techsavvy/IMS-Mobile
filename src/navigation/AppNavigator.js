
import React, { useMemo } from "react";

import {
    NavigationContainer,
    DefaultTheme,
    DarkTheme
} from "@react-navigation/native";

import {
    createNativeStackNavigator
} from "@react-navigation/native-stack";

// ==========================================
// CONTEXT PROVIDERS
// ==========================================

import {
    NotificationProvider
} from "../context/NotificationContext";

import {
    SyncProvider
} from "../context/SyncContext";

import {
    usePreferences
} from "../context/PreferencesContext";

// ==========================================
// MAIN SCREENS
// ==========================================

import DashboardScreen from
    "../screens/DashboardScreen";

import MedicinesScreen from
    "../screens/MedicinesScreen";

import MedicineDetailsScreen from
    "../screens/MedicineDetailsScreen";

import SuppliersScreen from
    "../screens/SuppliersScreen";

import SupplierDetailsScreen from
    "../screens/SupplierDetailsScreen";

import OrdersScreen from
    "../screens/OrdersScreen";

import OrderDetailsScreen from
    "../screens/OrderDetailsScreen";

import TransactionsScreen from
    "../screens/TransactionsScreen";

import TransactionDetailsScreen from
    "../screens/TransactionDetailsScreen";

// ==========================================
// BARCODE SCANNING
// ==========================================

import BarcodeScannerScreen from
    "../screens/BarcodeScannerScreen";

import BarcodeResultsScreen from
    "../screens/BarcodeResultsScreen";

// ==========================================
// NOTIFICATIONS AND REPORTS
// ==========================================

import NotificationsScreen from
    "../screens/NotificationsScreen";

import ReportsScreen from
    "../screens/ReportsScreen";

import ReportDetailsScreen from
    "../screens/ReportDetailsScreen";

// ==========================================
// ACCOUNT SETTINGS
// ==========================================

import SettingsScreen from
    "../screens/SettingsScreen";

import ProfileScreen from
    "../screens/ProfileScreen";

import ChangePasswordScreen from
    "../screens/ChangePasswordScreen";

import NotificationSettingsScreen from
    "../screens/NotificationSettingsScreen";

import AboutScreen from
    "../screens/AboutScreen";

// ==========================================
// APPLICATION PREFERENCES
// ==========================================

import LanguageScreen from
    "../screens/LanguageScreen";

import AppearanceScreen from
    "../screens/AppearanceScreen";

import DateFormatScreen from
    "../screens/DateFormatScreen";

import TimeZoneScreen from
    "../screens/TimeZoneScreen";

// ==========================================
// SESSION AND NETWORK
// ==========================================

import SessionTimeoutScreen from
    "../screens/SessionTimeoutScreen";

import ConnectionDetailsScreen from
    "../screens/ConnectionDetailsScreen";

// ==========================================
// OFFLINE INVENTORY
// ==========================================

import OfflineInventoryScreen from
    "../screens/OfflineInventoryScreen";

import OfflineMedicineDetailsScreen from
    "../screens/OfflineMedicineDetailsScreen";

// ==========================================
// DATA SYNCHRONISATION
// ==========================================

import SyncDetailsScreen from
    "../screens/SyncDetailsScreen";

// ==========================================
// SECURE STORAGE
// PHASE 12.6.5
// ==========================================

import SecureStorageScreen from
    "../screens/SecureStorageScreen";

// ==========================================
// STACK NAVIGATOR
// ==========================================

const Stack =
    createNativeStackNavigator();

// ==========================================
// MAIN APPLICATION NAVIGATOR
// ==========================================

export default function AppNavigator({

    user,

    onLogout

}) {

    const {

        colors,

        isDark

    } = usePreferences();

    // ======================================
    // DYNAMIC NAVIGATION THEME
    // ======================================

    const navigationTheme = useMemo(

        () => ({

            ...(isDark
                ? DarkTheme
                : DefaultTheme),

            colors: {

                ...(isDark
                    ? DarkTheme.colors
                    : DefaultTheme.colors),

                primary: colors.blue,

                background: colors.background,

                card: colors.surface,

                text: colors.text,

                border: colors.border,

                notification: colors.red

            }

        }),

        [colors, isDark]

    );

    // ======================================
    // APPLICATION NAVIGATION
    // ======================================

    return (

        <NotificationProvider user={user}>

            <SyncProvider user={user}>

                <NavigationContainer

                    theme={navigationTheme}

                >

                    <Stack.Navigator

                        initialRouteName="Dashboard"

                        screenOptions={{

                            headerShown: false,

                            animation: "slide_from_right",

                            contentStyle: {

                                backgroundColor:
                                    colors.background

                            }

                        }}

                    >

                        {/* =======================
                            DASHBOARD
                        ======================== */}

                        <Stack.Screen name="Dashboard">

                            {props => (

                                <DashboardScreen

                                    {...props}

                                    user={user}

                                    onLogout={onLogout}

                                />

                            )}

                        </Stack.Screen>

                        {/* =======================
                            MEDICINES
                        ======================== */}

                        <Stack.Screen

                            name="Medicines"

                            component={MedicinesScreen}

                        />

                        <Stack.Screen

                            name="MedicineDetails"

                            component={MedicineDetailsScreen}

                        />

                        {/* =======================
                            OFFLINE INVENTORY
                        ======================== */}

                        <Stack.Screen

                            name="OfflineInventory"

                            component={OfflineInventoryScreen}

                        />

                        <Stack.Screen

                            name="OfflineMedicineDetails"

                            component={OfflineMedicineDetailsScreen}

                        />

                        {/* =======================
                            SUPPLIERS
                        ======================== */}

                        <Stack.Screen

                            name="Suppliers"

                            component={SuppliersScreen}

                        />

                        <Stack.Screen

                            name="SupplierDetails"

                            component={SupplierDetailsScreen}

                        />

                        {/* =======================
                            PURCHASE ORDERS
                        ======================== */}

                        <Stack.Screen

                            name="Orders"

                            component={OrdersScreen}

                        />

                        <Stack.Screen

                            name="OrderDetails"

                            component={OrderDetailsScreen}

                        />

                        {/* =======================
                            TRANSACTIONS
                        ======================== */}

                        <Stack.Screen

                            name="Transactions"

                            component={TransactionsScreen}

                        />

                        <Stack.Screen

                            name="TransactionDetails"

                            component={TransactionDetailsScreen}

                        />

                        {/* =======================
                            NOTIFICATIONS
                        ======================== */}

                        <Stack.Screen

                            name="Notifications"

                            component={NotificationsScreen}

                        />

                        {/* =======================
                            REPORTS
                        ======================== */}

                        <Stack.Screen

                            name="Reports"

                            component={ReportsScreen}

                        />

                        <Stack.Screen

                            name="ReportDetails"

                            component={ReportDetailsScreen}

                        />

                        {/* =======================
                            BARCODE SCANNING
                        ======================== */}

                        <Stack.Screen

                            name="BarcodeScanner"

                            component={BarcodeScannerScreen}

                        />

                        <Stack.Screen

                            name="BarcodeResults"

                            component={BarcodeResultsScreen}

                        />

                        {/* =======================
                            SETTINGS
                        ======================== */}

                        <Stack.Screen name="Settings">

                            {props => (

                                <SettingsScreen

                                    {...props}

                                    user={user}

                                    onLogout={onLogout}

                                />

                            )}

                        </Stack.Screen>

                        {/* =======================
                            ACCOUNT PROFILE
                        ======================== */}

                        <Stack.Screen name="Profile">

                            {props => (

                                <ProfileScreen

                                    {...props}

                                    user={user}

                                />

                            )}

                        </Stack.Screen>

                        {/* =======================
                            CHANGE PASSWORD
                        ======================== */}

                        <Stack.Screen name="ChangePassword">

                            {props => (

                                <ChangePasswordScreen

                                    {...props}

                                    user={user}

                                    onLogout={onLogout}

                                />

                            )}

                        </Stack.Screen>

                        {/* =======================
                            NOTIFICATION SETTINGS
                        ======================== */}

                        <Stack.Screen name="NotificationSettings">

                            {props => (

                                <NotificationSettingsScreen

                                    {...props}

                                    user={user}

                                />

                            )}

                        </Stack.Screen>

                        {/* =======================
                            APPLICATION PREFERENCES
                        ======================== */}

                        <Stack.Screen

                            name="Language"

                            component={LanguageScreen}

                        />

                        <Stack.Screen

                            name="Appearance"

                            component={AppearanceScreen}

                        />

                        <Stack.Screen

                            name="DateFormat"

                            component={DateFormatScreen}

                        />

                        <Stack.Screen

                            name="TimeZone"

                            component={TimeZoneScreen}

                        />

                        {/* =======================
                            SESSION SECURITY
                        ======================== */}

                        <Stack.Screen

                            name="SessionTimeout"

                            component={SessionTimeoutScreen}

                        />

                        {/* =======================
                            CONNECTION DETAILS
                        ======================== */}

                        <Stack.Screen

                            name="ConnectionDetails"

                            component={ConnectionDetailsScreen}

                        />

                        {/* =======================
                            DATA SYNCHRONISATION
                        ======================== */}

                        <Stack.Screen

                            name="SyncDetails"

                            component={SyncDetailsScreen}

                        />

                        {/* =======================
                            SECURE STORAGE
                            PHASE 12.6.5
                        ======================== */}

                        <Stack.Screen

                            name="SecureStorage"

                            component={SecureStorageScreen}

                        />

                        {/* =======================
                            ABOUT APPLICATION
                        ======================== */}

                        <Stack.Screen

                            name="About"

                            component={AboutScreen}

                        />

                    </Stack.Navigator>

                </NavigationContainer>

            </SyncProvider>

        </NotificationProvider>

    );
}
