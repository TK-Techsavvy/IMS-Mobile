import React, {
    useState,
    useCallback,
    useRef
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Linking,
    Keyboard
} from "react-native";

import {
    CameraView,
    useCameraPermissions
} from "expo-camera";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    useFocusEffect,
    useIsFocused
} from "@react-navigation/native";

import {
    useAppTheme
} from "../hooks/useAppTheme";

import {
    ThemedScreen,
    ThemedHeader,
    ThemedScroll,
    ThemedCard,
    ThemedButton,
    ThemedInput,
    ThemedBanner
} from "../components/ThemedUI";

import {
    SUPPORTED_BARCODE_TYPES,
    normaliseBarcode,
    isValidBarcode,
    lookupBarcode
} from "../services/barcodeService";

export default function BarcodeScannerScreen({
    navigation
}) {
    const {
        colors,
        styles,
        t
    } = useAppTheme(createStyles);

    const isFocused = useIsFocused();

    const [
        permission,
        requestPermission
    ] = useCameraPermissions();

    const [mode, setMode] = useState("camera");
    const [code, setCode] = useState("");
    const [torch, setTorch] = useState(false);
    const [loading, setLoading] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [error, setError] = useState("");
    const [cameraError, setCameraError] = useState(false);

    const requestRunning = useRef(false);
    const active = useRef(false);
    const requestVersion = useRef(0);

    // ======================================
    // SCREEN LIFECYCLE
    // ======================================

    useFocusEffect(
        useCallback(() => {
            active.current = true;

            requestRunning.current = false;

            setScanned(false);
            setLoading(false);
            setTorch(false);
            setError("");

            return () => {
                active.current = false;
                requestVersion.current++;
                requestRunning.current = false;
            };
        }, [])
    );

    // ======================================
    // CHANGE SCANNING MODE
    // ======================================

    const changeMode = nextMode => {
        if (requestRunning.current) return;

        setMode(nextMode);
        setError("");
        setScanned(false);
        setTorch(false);
        setCameraError(false);
    };

    // ======================================
    // SEARCH INVENTORY
    // ======================================

    const searchBarcode = useCallback(
        async value => {
            if (
                requestRunning.current ||
                !active.current
            ) {
                return;
            }

            const cleanCode =
                normaliseBarcode(value);

            if (!isValidBarcode(cleanCode)) {
                setError("invalidBarcode");
                return;
            }

            requestRunning.current = true;

            const version =
                ++requestVersion.current;

            setLoading(true);
            setScanned(true);
            setTorch(false);
            setError("");
            setCode(cleanCode);

            Keyboard.dismiss();

            try {
                const result =
                    await lookupBarcode(cleanCode);

                if (
                    !active.current ||
                    version !== requestVersion.current
                ) {
                    return;
                }

                navigation.navigate(
                    "BarcodeResults",
                    {
                        code: result.code,
                        matches: result.matches,
                        checkedAt: result.checkedAt
                    }
                );

            } catch (err) {
                if (
                    active.current &&
                    version === requestVersion.current
                ) {
                    setError(
                        err.message ||
                        "barcodeLookupFailed"
                    );
                }

            } finally {
                if (
                    active.current &&
                    version === requestVersion.current
                ) {
                    requestRunning.current = false;
                    setLoading(false);
                }
            }
        },
        [navigation]
    );

    // ======================================
    // CAMERA BARCODE EVENT
    // ======================================

    const handleBarcodeScanned = event => {
        if (
            scanned ||
            loading ||
            requestRunning.current ||
            !isFocused
        ) {
            return;
        }

        searchBarcode(event.data);
    };

    // ======================================
    // RESET SCANNER
    // ======================================

    const resetScanner = () => {
        if (requestRunning.current) return;

        setScanned(false);
        setCode("");
        setError("");
        setTorch(false);
    };

    // ======================================
    // REQUEST CAMERA PERMISSION
    // ======================================

    const handlePermission = async () => {
        try {
            if (
                permission &&
                !permission.canAskAgain
            ) {
                await Linking.openSettings();
                return;
            }

            await requestPermission();

        } catch {
            setCameraError(true);
        }
    };

    // ======================================
    // CAMERA CONTENT
    // ======================================

    const renderCamera = () => {
        if (!permission) {
            return (
                <View style={styles.permissionCard}>
                    <ActivityIndicator
                        size="large"
                        color={colors.blue}
                    />
                </View>
            );
        }

        if (!permission.granted) {
            return (
                <View style={styles.permissionCard}>
                    <View style={styles.largeIcon}>
                        <Ionicons
                            name="camera-outline"
                            size={38}
                            color={colors.blue}
                        />
                    </View>

                    <Text style={styles.cardTitle}>
                        {t("cameraPermission")}
                    </Text>

                    <Text style={styles.description}>
                        {t("cameraPermissionDescription")}
                    </Text>

                    <ThemedButton
                        title={
                            permission.canAskAgain
                                ? t("allowCamera")
                                : t("openDeviceSettings")
                        }
                        icon="camera-outline"
                        onPress={handlePermission}
                    />

                    <ThemedButton
                        title={t("manualEntry")}
                        variant="outline"
                        onPress={() =>
                            changeMode("manual")
                        }
                    />
                </View>
            );
        }

        if (cameraError) {
            return (
                <ThemedCard>
                    <ThemedBanner
                        type="warning"
                        message={t("cameraUnavailable")}
                    />

                    <ThemedButton
                        title={t("manualEntry")}
                        onPress={() =>
                            changeMode("manual")
                        }
                    />
                </ThemedCard>
            );
        }

        return (
            <>
                <View style={styles.cameraContainer}>
                    {isFocused &&
                    !scanned &&
                    !loading ? (
                        <CameraView
                            style={StyleSheet.absoluteFill}
                            facing="back"
                            enableTorch={torch}
                            barcodeScannerSettings={{
                                barcodeTypes:
                                    SUPPORTED_BARCODE_TYPES
                            }}
                            onBarcodeScanned={
                                handleBarcodeScanned
                            }
                            onMountError={() =>
                                setCameraError(true)
                            }
                        />
                    ) : (
                        <View style={styles.cameraPlaceholder}>
                            {loading ? (
                                <ActivityIndicator
                                    size="large"
                                    color="#FFFFFF"
                                />
                            ) : (
                                <Ionicons
                                    name="scan-outline"
                                    size={60}
                                    color="#FFFFFF"
                                />
                            )}
                        </View>
                    )}

                    {!scanned && !loading && (
                        <View
                            pointerEvents="none"
                            style={styles.scannerOverlay}
                        >
                            <View style={styles.scanFrame}>
                                <View style={[
                                    styles.corner,
                                    styles.topLeft
                                ]}/>

                                <View style={[
                                    styles.corner,
                                    styles.topRight
                                ]}/>

                                <View style={[
                                    styles.corner,
                                    styles.bottomLeft
                                ]}/>

                                <View style={[
                                    styles.corner,
                                    styles.bottomRight
                                ]}/>

                                <View style={styles.scanLine}/>
                            </View>
                        </View>
                    )}

                    {!scanned && !loading && (
                        <TouchableOpacity
                            style={[
                                styles.flashButton,
                                torch && {
                                    backgroundColor:
                                        colors.blue
                                }
                            ]}
                            onPress={() =>
                                setTorch(previous => !previous)
                            }
                            accessibilityRole="button"
                            accessibilityLabel={t("flashlight")}
                            accessibilityState={{
                                selected: torch
                            }}
                        >
                            <Ionicons
                                name={
                                    torch
                                        ? "flash"
                                        : "flash-outline"
                                }
                                size={25}
                                color="#FFFFFF"
                            />
                        </TouchableOpacity>
                    )}
                </View>

                <Text style={styles.instructions}>
                    {loading
                        ? t("searchingBarcode")
                        : t("scanInstructions")}
                </Text>

                {scanned && !loading && (
                    <ThemedButton
                        title={t("scanAgain")}
                        icon="scan-outline"
                        onPress={resetScanner}
                    />
                )}
            </>
        );
    };

    // ======================================
    // MAIN INTERFACE
    // ======================================

    return (
        <ThemedScreen>
            <ThemedHeader
                title={t("barcodeScanner")}
                subtitle="IMS Mobile"
                navigation={navigation}
            />

            <ThemedScroll>
                <View style={styles.introduction}>
                    <View style={styles.largeIcon}>
                        <Ionicons
                            name="barcode-outline"
                            size={35}
                            color={colors.blue}
                        />
                    </View>

                    <Text style={styles.title}>
                        {t("scanMedicine")}
                    </Text>

                    <Text style={styles.description}>
                        {t("scanInstructions")}
                    </Text>
                </View>

                {/* SCANNING MODE */}

                <View style={styles.modeSelector}>
                    {[
                        [
                            "camera",
                            "cameraMode",
                            "camera-outline"
                        ],
                        [
                            "manual",
                            "manualEntry",
                            "keypad-outline"
                        ]
                    ].map(([value, label, icon]) => {
                        const selected = mode === value;

                        return (
                            <TouchableOpacity
                                key={value}
                                disabled={loading}
                                onPress={() =>
                                    changeMode(value)
                                }
                                style={[
                                    styles.modeButton,
                                    selected &&
                                        styles.selectedMode
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected
                                }}
                            >
                                <Ionicons
                                    name={icon}
                                    size={20}
                                    color={
                                        selected
                                            ? colors.buttonText
                                            : colors.muted
                                    }
                                />

                                <Text style={[
                                    styles.modeText,
                                    selected && {
                                        color: colors.buttonText
                                    }
                                ]}>
                                    {t(label)}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* CAMERA */}

                {mode === "camera" && renderCamera()}

                {/* ERROR */}

                {!!error && (
                    <ThemedBanner
                        type="danger"
                        message={t(error)}
                    />
                )}

                {/* MANUAL ENTRY */}

                <ThemedCard>
                    <Text style={styles.cardTitle}>
                        {t("manualEntry")}
                    </Text>

                    <ThemedInput
                        label={t("barcode") + " / SKU"}
                        icon="barcode-outline"
                        value={code}
                        onChangeText={setCode}
                        placeholder={t("enterBarcode")}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                        maxLength={255}
                        returnKeyType="search"
                        onSubmitEditing={() =>
                            searchBarcode(code)
                        }
                    />

                    <ThemedButton
                        title={t("searchMedicine")}
                        icon="search-outline"
                        loading={loading}
                        disabled={loading || !code.trim()}
                        onPress={() =>
                            searchBarcode(code)
                        }
                    />

                    {!!code && !loading && (
                        <ThemedButton
                            title={t("clear")}
                            variant="outline"
                            onPress={resetScanner}
                        />
                    )}
                </ThemedCard>

                <ThemedBanner
                    type="info"
                    message={t("barcodeReadOnly")}
                />
            </ThemedScroll>
        </ThemedScreen>
    );
}

// ==========================================
// DYNAMIC STYLES
// ==========================================

function createStyles(colors) {
    return StyleSheet.create({
        introduction: {
            alignItems: "center",
            paddingVertical: 14,
            marginBottom: 15
        },

        largeIcon: {
            width: 76,
            height: 76,
            borderRadius: 22,
            backgroundColor: colors.blueLight,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 15
        },

        title: {
            fontSize: 24,
            fontWeight: "800",
            color: colors.text,
            textAlign: "center"
        },

        description: {
            fontSize: 13,
            color: colors.muted,
            textAlign: "center",
            lineHeight: 20,
            marginTop: 8,
            marginBottom: 12
        },

        modeSelector: {
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 13,
            padding: 5,
            gap: 5,
            marginBottom: 16
        },

        modeButton: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 13,
            borderRadius: 9,
            gap: 7
        },

        selectedMode: {
            backgroundColor: colors.button
        },

        modeText: {
            fontSize: 13,
            fontWeight: "700",
            color: colors.muted
        },

        cameraContainer: {
            height: 310,
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: "#101820",
            position: "relative"
        },

        cameraPlaceholder: {
            flex: 1,
            alignItems: "center",
            justifyContent: "center"
        },

        scannerOverlay: {
            ...StyleSheet.absoluteFillObject,
            alignItems: "center",
            justifyContent: "center"
        },

        scanFrame: {
            width: "80%",
            height: 150,
            justifyContent: "center"
        },

        corner: {
            position: "absolute",
            width: 30,
            height: 30,
            borderColor: "#FFFFFF"
        },

        topLeft: {
            top: 0,
            left: 0,
            borderTopWidth: 4,
            borderLeftWidth: 4,
            borderTopLeftRadius: 8
        },

        topRight: {
            top: 0,
            right: 0,
            borderTopWidth: 4,
            borderRightWidth: 4,
            borderTopRightRadius: 8
        },

        bottomLeft: {
            bottom: 0,
            left: 0,
            borderBottomWidth: 4,
            borderLeftWidth: 4,
            borderBottomLeftRadius: 8
        },

        bottomRight: {
            bottom: 0,
            right: 0,
            borderBottomWidth: 4,
            borderRightWidth: 4,
            borderBottomRightRadius: 8
        },

        scanLine: {
            height: 2,
            backgroundColor: "#60A5FA",
            marginHorizontal: 8
        },

        flashButton: {
            position: "absolute",
            bottom: 15,
            right: 15,
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: "rgba(0,0,0,0.65)",
            alignItems: "center",
            justifyContent: "center"
        },

        instructions: {
            color: colors.muted,
            fontSize: 12,
            lineHeight: 19,
            textAlign: "center",
            marginVertical: 14
        },

        permissionCard: {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 20,
            alignItems: "center",
            gap: 12,
            marginBottom: 16
        },

        cardTitle: {
            fontSize: 16,
            fontWeight: "800",
            color: colors.text,
            marginBottom: 10
        }
    });
}