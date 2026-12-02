import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    usePreferences
} from "../context/PreferencesContext";

import DesignCard from "./DesignCard";

import DesignButton from "./DesignButton";

import InlineFeedback from "./InlineFeedback";

import ProgressIndicator from
    "./ProgressIndicator";

export default function ReportExportPanel({
    onExportPDF,
    onExportCSV,
    exporting = null,
    disabled = false,
    error = null
}) {
    const {
        colors,
        t
    } = usePreferences();

    const busy =
        exporting === "pdf" ||
        exporting === "csv";

    return (
        <DesignCard
            title={t("exportReport")}
            icon="download-outline"
        >
            <View style={styles.content}>
                <Text
                    style={[
                        styles.description,
                        { color: colors.muted }
                    ]}
                >
                    {t("exportReportDescription")}
                </Text>

                {!!error && (
                    <InlineFeedback
                        type="danger"
                        message={error}
                    />
                )}

                {busy && (
                    <ProgressIndicator
                        label={t("processing")}
                    />
                )}

                <DesignButton
                    title={t("exportPDF")}

                    icon="document-text-outline"

                    loading={exporting === "pdf"}

                    disabled={
                        disabled ||
                        busy ||
                        typeof onExportPDF !== "function"
                    }

                    onPress={onExportPDF}
                />

                <DesignButton
                    title={t("exportCSV")}

                    icon="grid-outline"

                    variant="outline"

                    loading={exporting === "csv"}

                    disabled={
                        disabled ||
                        busy ||
                        typeof onExportCSV !== "function"
                    }

                    onPress={onExportCSV}
                />
            </View>
        </DesignCard>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: 12
    },

    description: {
        fontSize: 13,
        lineHeight: 21
    }
});