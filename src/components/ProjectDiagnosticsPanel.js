import React, {
    useState,
    useEffect,
    useRef
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import {
    Ionicons
} from "@expo/vector-icons";

import {
    usePreferences
} from "../context/PreferencesContext";

import {
    useSession
} from "../context/SessionContext";

import {
    getSessionVersion
} from "../services/sessionService";

import {
    runProjectDiagnostics
} from "../utils/projectDiagnostics";

export default function ProjectDiagnosticsPanel() {
    const { colors } = usePreferences();

    const { user } = useSession();

    const [running, setRunning] =
        useState(false);

    const [report, setReport] =
        useState(null);

    const [error, setError] =
        useState(null);

    const mounted = useRef(false);

    const busy = useRef(false);

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
        };
    }, []);

    const runDiagnostics = async () => {
        if (
            !__DEV__ ||
            busy.current ||
            !user
        ) {
            return;
        }

        busy.current = true;

        const version =
            getSessionVersion();

        setRunning(true);
        setError(null);
        setReport(null);

        try {
            const result =
                await runProjectDiagnostics(
                    user
                );

            if (
                mounted.current &&
                version === getSessionVersion() &&
                !result.cancelled
            ) {
                setReport(result);
            }

        } catch {
            if (mounted.current) {
                setError(
                    "Unable to complete diagnostics."
                );
            }

        } finally {
            busy.current = false;

            if (mounted.current) {
                setRunning(false);
            }
        }
    };

    if (!__DEV__) {
        return null;
    }

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border
                }
            ]}
        >
            <View style={styles.heading}>
                <Ionicons
                    name="construct-outline"
                    size={23}
                    color={colors.blue}
                />

                <Text
                    style={[
                        styles.title,
                        { color: colors.text }
                    ]}
                >
                    Project Diagnostics
                </Text>
            </View>

            <Text
                style={[
                    styles.subtitle,
                    { color: colors.muted }
                ]}
            >
                Development environment only
            </Text>

            {report && (
                <View
                    style={[
                        styles.summary,
                        {
                            backgroundColor:
                                report.success
                                    ? colors.greenLight
                                    : colors.orangeLight
                        }
                    ]}
                >
                    <Text
                        style={[
                            styles.score,
                            {
                                color:
                                    report.success
                                        ? colors.green
                                        : colors.orange
                            }
                        ]}
                    >
                        {report.passed}/{report.total}
                    </Text>

                    <Text
                        style={[
                            styles.subtitle,
                            { color: colors.text }
                        ]}
                    >
                        Diagnostic checks passed
                    </Text>

                    <Text
                        style={[
                            styles.subtitle,
                            { color: colors.muted }
                        ]}
                    >
                        {report.duration} ms
                    </Text>
                </View>
            )}

            {report?.results.map(result => (
                <View
                    key={result.name}
                    style={[
                        styles.resultRow,
                        { borderColor: colors.border }
                    ]}
                >
                    <Ionicons
                        name={
                            result.success
                                ? "checkmark-circle"
                                : "close-circle"
                        }
                        size={21}
                        color={
                            result.success
                                ? colors.green
                                : colors.red
                        }
                    />

                    <View style={styles.resultContent}>
                        <Text
                            style={[
                                styles.resultName,
                                { color: colors.text }
                            ]}
                        >
                            {result.name}
                        </Text>

                        {!!result.details && (
                            <Text
                                style={[
                                    styles.subtitle,
                                    { color: colors.muted }
                                ]}
                            >
                                {result.details}
                            </Text>
                        )}
                    </View>
                </View>
            ))}

            {!!error && (
                <Text
                    style={[
                        styles.subtitle,
                        { color: colors.red }
                    ]}
                >
                    {error}
                </Text>
            )}

            <TouchableOpacity
                accessibilityRole="button"
                disabled={running}
                onPress={runDiagnostics}
                style={[
                    styles.button,
                    {
                        backgroundColor: colors.blue,
                        opacity: running ? 0.6 : 1
                    }
                ]}
            >
                {running ? (
                    <ActivityIndicator color="#FFFFFF"/>
                ) : (
                    <Ionicons
                        name="play-outline"
                        size={19}
                        color="#FFFFFF"
                    />
                )}

                <Text style={styles.buttonText}>
                    {running
                        ? "Running diagnostics..."
                        : "Run diagnostics"}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderWidth: 1,
        borderRadius: 15,
        marginBottom: 14
    },

    heading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },

    title: {
        fontSize: 16,
        fontWeight: "700"
    },

    subtitle: {
        fontSize: 12,
        lineHeight: 19,
        marginTop: 4
    },

    summary: {
        borderRadius: 12,
        padding: 18,
        marginVertical: 15,
        alignItems: "center"
    },

    score: {
        fontSize: 32,
        fontWeight: "800"
    },

    resultRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 12,
        borderBottomWidth: 1,
        gap: 10
    },

    resultContent: {
        flex: 1
    },

    resultName: {
        fontSize: 13,
        fontWeight: "600"
    },

    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 48,
        borderRadius: 10,
        gap: 8,
        marginTop: 16
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700"
    }
});