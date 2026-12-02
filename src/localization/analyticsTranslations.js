const entries = {
    notifications: [
        "Notifications",
        "Izaziso",
        "Litsebiso"
    ],
    notificationPreferences: [
        "Notification Preferences",
        "Izilungiselelo zezaziso",
        "Litlhophiso tsa litsebiso"
    ],
    unread: ["Unread", "Okungafundiwe", "Tse sa baloang"],
    read: ["Read", "Okufundiwe", "Tse baliloeng"],
    warnings: ["Warnings", "Izexwayiso", "Litemoso"],
    warning: ["Warning", "Isexwayiso", "Temoso"],
    information: ["Information", "Ulwazi", "Tlhahisoleseling"],
    critical: ["Critical", "Okubucayi", "Mahlonoko"],
    all: ["All", "Konke", "Tsohle"],
    stock: ["Stock", "Isitoko", "Setoko"],
    expiry: ["Expiry", "Ukuphelelwa isikhathi", "Ho felloa ke nako"],
    markAsRead: [
        "Mark as read",
        "Maka njengokufundiwe",
        "Tšoaea e baliloe"
    ],
    markAsUnread: [
        "Mark as unread",
        "Maka njengokungafundiwe",
        "Tšoaea e sa baloa"
    ],
    markAllAsRead: [
        "Mark all as read",
        "Maka konke njengokufundiwe",
        "Tšoaea tsohle li baliloe"
    ],
    markAllAsUnread: [
        "Mark all as unread",
        "Maka konke njengokungafundiwe",
        "Tšoaea tsohle li sa baloa"
    ],
    searchNotifications: [
        "Search notifications...",
        "Sesha izaziso...",
        "Batla litsebiso..."
    ],
    noNotifications: [
        "No notifications found",
        "Azikho izaziso",
        "Ha ho litsebiso"
    ],
    lastChecked: [
        "Last checked",
        "Kugcine ukuhlolwa",
        "E qetetse ho hlahlojoa"
    ],
    criticalStock: [
        "Critical Stock",
        "Isitoko esibucayi",
        "Setoko se mahlonoko"
    ],
    lowStock: [
        "Low Stock",
        "Isitoko esiphansi",
        "Setoko se tlase"
    ],
    normalStock: [
        "Normal Stock",
        "Isitoko esijwayelekile",
        "Setoko se tloaelehileng"
    ],
    expiringSoon: [
        "Expiring Soon",
        "Iphelelwa isikhathi maduze",
        "E felloa ke nako haufinyane"
    ],
    expiredBatch: [
        "Expired Medicine Batch",
        "Iqoqo lemithi eliphelelwe isikhathi",
        "Sehlopha sa meriana se felletsoeng ke nako"
    ],
    expiresToday: [
        "Batch Expires Today",
        "Iqoqo liphelelwa isikhathi namuhla",
        "Sehlopha se felloa ke nako kajeno"
    ],
    missingExpiry: [
        "Missing Expiry Date",
        "Usuku lokuphelelwa alukho",
        "Letsatsi la ho felloa ke nako ha le eo"
    ],
    overdueOrder: [
        "Overdue Purchase Order",
        "I-oda elidlule isikhathi",
        "Odara e fetileng nako"
    ],
    remainingUnits: [
        "{medicine} has {quantity} units remaining.",
        "{medicine} inamayunithi angu-{quantity} asele.",
        "{medicine} e na le diyuniti tse {quantity} tse setseng."
    ],
    batchExpiryMessage: [
        "{medicine} — Batch {batch}. Expiry: {date}.",
        "{medicine} — Iqoqo {batch}. Ukuphelelwa: {date}.",
        "{medicine} — Sehlopha {batch}. Ho felloa: {date}."
    ],
    missingExpiryMessage: [
        "{medicine} has stock without a valid expiry date.",
        "{medicine} inesitoko esingenalo usuku oluvumelekile.",
        "{medicine} e na le setoko se se nang letsatsi le nepahetseng."
    ],
    overdueOrderMessage: [
        "{order} — Expected delivery: {date}.",
        "{order} — Ukulethwa okulindelekile: {date}.",
        "{order} — Phano e lebelletsoeng: {date}."
    ],
    emailNotifications: [
        "Email Notifications",
        "Izaziso ze-imeyili",
        "Litsebiso tsa imeile"
    ],
    pushNotifications: [
        "Push Notifications",
        "Izaziso zocingo",
        "Litsebiso tsa mohala"
    ],
    inAppNotifications: [
        "In-App Notifications",
        "Izaziso zangaphakathi",
        "Litsebiso tsa sesebelisoa"
    ],
    preferencesSaved: [
        "Preferences saved successfully.",
        "Izilungiselelo zigciniwe.",
        "Litlhophiso li bolokiloe."
    ],
    deliveryNotice: [
        "Email and push delivery are not yet implemented. In-app alerts remain available.",
        "Izaziso ze-imeyili nezocingo azikasebenzi. Izaziso zangaphakathi ziyatholakala.",
        "Litsebiso tsa imeile le mohala ha li so sebetse. Litsebiso tsa sesebelisoa lia fumaneha."
    ],
    reports: ["Reports", "Imibiko", "Litlaleho"],
    analytics: ["Analytics", "Ukuhlaziya", "Tlhahlobo"],
    inventory: ["Inventory", "Isitoko", "Setoko"],
    procurement: ["Procurement", "Ukuthenga", "Theko ea thepa"],
    inventoryValue: [
        "Inventory Value",
        "Inani lesitoko",
        "Boleng ba setoko"
    ],
    categoryAnalysis: [
        "Category Analysis",
        "Ukuhlaziywa kwezigaba",
        "Tlhahlobo ea mekhahlelo"
    ],
    stockMovementAnalysis: [
        "Stock Movement Analysis",
        "Ukuhlaziywa kokuhamba kwesitoko",
        "Tlhahlobo ea motsamao oa setoko"
    ],
    stockLossAnalysis: [
        "Stock Loss Analysis",
        "Ukuhlaziywa kokulahleka kwesitoko",
        "Tlhahlobo ea tahlehelo ea setoko"
    ],
    monthlyExpenditure: [
        "Monthly Expenditure",
        "Izindleko zanyanga zonke",
        "Litšenyehelo tsa khoeli"
    ],
    supplierPerformance: [
        "Supplier Performance",
        "Ukusebenza kwabahlinzeki",
        "Ts'ebetso ea bafani"
    ],
    purchaseOrderAnalysis: [
        "Purchase Order Analysis",
        "Ukuhlaziywa kwama-oda",
        "Tlhahlobo ea liodara"
    ],
    returnsAnalysis: [
        "Returns Analysis",
        "Ukuhlaziywa kokubuyiselwa",
        "Tlhahlobo ea thepa e khutlisitsoeng"
    ],
    reportDetails: [
        "Report Details",
        "Imininingwane yombiko",
        "Lintlha tsa tlaleho"
    ],
    reportingPeriod: [
        "Reporting Period",
        "Isikhathi sombiko",
        "Nako ea tlaleho"
    ],
    currentSnapshot: [
        "Current Inventory Snapshot",
        "Isimo sesitoko samanje",
        "Boemo ba setoko hona joale"
    ],
    detailedRecords: [
        "Detailed Records",
        "Amarekhodi anemininingwane",
        "Lirekoto tse qaqileng"
    ],
    generatedAt: [
        "Generated At",
        "Kwenziwe ngesikhathi",
        "E hlahisitsoe ka nako"
    ],
    exportPdf: [
        "Export PDF",
        "Khipha i-PDF",
        "Romela PDF"
    ],
    exportCsv: [
        "Export CSV",
        "Khipha i-CSV",
        "Romela CSV"
    ],
    viewReport: [
        "View Report",
        "Buka umbiko",
        "Sheba tlaleho"
    ],
    searchReports: [
        "Search reports...",
        "Sesha imibiko...",
        "Batla litlaleho..."
    ],
    searchRecords: [
        "Search records...",
        "Sesha amarekhodi...",
        "Batla lirekoto..."
    ],
    totalRecords: [
        "Total Records",
        "Inani lamarekhodi",
        "Palo ea lirekoto"
    ],
    totalUnits: [
        "Total Units",
        "Inani lamayunithi",
        "Palo ea diyuniti"
    ],
    stockDistribution: [
        "Stock Distribution",
        "Ukusatshalaliswa kwesitoko",
        "Kabo ea setoko"
    ],
    recordedValue: [
        "Recorded Value",
        "Inani elirekhodiwe",
        "Boleng bo rekotiloeng"
    ],
    showMore: ["Show More", "Bonisa okuningi", "Bontša tse ling"],
    showLess: ["Show Less", "Bonisa okuncane", "Bontša tse fokolang"],
    noRecords: [
        "No records available",
        "Awekho amarekhodi",
        "Ha ho lirekoto"
    ],
    confidential: [
        "Confidential — Internal business use.",
        "Okuyimfihlo — Ukusetshenziswa kwangaphakathi.",
        "Lekunutu — Tšebeliso ea ka hare."
    ]
};

export const analyticsTranslations = {
    en: {},
    zu: {},
    st: {}
};

Object.entries(entries).forEach(([key, values]) => {
    analyticsTranslations.en[key] = values[0];
    analyticsTranslations.zu[key] = values[1];
    analyticsTranslations.st[key] = values[2];
});

export default analyticsTranslations;