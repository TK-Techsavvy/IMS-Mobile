import React from "react";

import {
    getSuppliers
} from "../api/api";

import {
    usePreferences
} from "../context/PreferencesContext";

import RecordListScreen from "../components/RecordListScreen";
import SupplierCard from "../components/SupplierCard";

import {
    formatSupplierLocation
} from "../utils/supplierUtils";

function getSupplierSearchText(supplier) {
    return [
        supplier.supplier_id,
        supplier.supplier_name,
        supplier.contact_person,
        supplier.email,
        supplier.phone,
        supplier.phone_number,
        supplier.address,
        supplier.city,
        supplier.province,
        formatSupplierLocation(supplier)
    ]
        .filter(Boolean)
        .join(" ");
}

function getSupplierStatus(supplier) {
    return String(supplier.status || "")
        .trim()
        .toLowerCase();
}

function getFilters(records) {
    const filters = [
        { value: "all", label: "all" }
    ];

    const statuses = new Set(
        records
            .map(getSupplierStatus)
            .filter(Boolean)
    );

    statuses.forEach(status => {
        filters.push({
            value: status,
            label: status
        });
    });

    return filters;
}

function matchesFilter(supplier, filter) {
    return filter === "all" ||
        getSupplierStatus(supplier) === filter;
}

function getStatistics(records) {
    return [
        {
            key: "total",
            label: "totalSuppliers",
            value: records.length,
            icon: "business-outline",
            type: "info"
        },
        {
            key: "active",
            label: "active",
            value: records.filter(
                item => getSupplierStatus(item) === "active"
            ).length,
            icon: "checkmark-circle-outline",
            type: "success"
        },
        {
            key: "inactive",
            label: "inactive",
            value: records.filter(
                item => getSupplierStatus(item) === "inactive"
            ).length,
            icon: "close-circle-outline",
            type: "warning"
        }
    ];
}

export default function SuppliersScreen({
    navigation
}) {
    const { t } = usePreferences();

    return (
        <RecordListScreen
            navigation={navigation}
            title="suppliers"
            subtitle="supplierDirectory"
            loadRecords={getSuppliers}
            errorKey="supplierLoadFailed"
            emptyKey="noSuppliers"
            searchKey="searchSuppliers"
            recordKey="supplier_id"
            getSearchText={getSupplierSearchText}
            getFilters={getFilters}
            matchesFilter={matchesFilter}
            getStatistics={getStatistics}
            renderRecord={supplier => (
                <SupplierCard
                    supplier={supplier}
                    onPress={() =>
                        navigation.navigate(
                            "SupplierDetails",
                            {
                                supplierId:
                                    supplier.supplier_id
                            }
                        )
                    }
                />
            )}
        />
    );
}