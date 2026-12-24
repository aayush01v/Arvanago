export type AdminTab =
    | 'dashboard'
    | 'courses'
    | 'store'
    | 'coupons'
    | 'blog'
    | 'users'
    | 'settings';

export type TimeframeKey = '7d' | '30d' | '6m' | '1y';

export interface KpiSummary {
    totalRevenue: number;
    revenueDelta: number;
    activeLearners: number;
    learnersDelta: number;
    paidOrdersCount: number;
    ordersDelta: number;
    completionRate: number;
    conversionRate: number;
    conversionDelta: number;
    avgOrderValue: number;
    sparklines: {
        revenue: number[];
        learners: number[];
        orders: number[];
        conversion: number[];
    };
}

export interface TimeframeDataset {
    label: string;
    kpis: KpiSummary;
    revenueCategories: string[];
    revenueSeries: { name: string; data: number[] }[];
    engagementCategories: string[];
    engagementSeries: { name: string; data: number[] }[];
    categoryLabels: string[];
    categorySeries: number[];
    topItems: {
        id: string;
        type: 'Course' | 'Product';
        title: string;
        category: string;
        price: number;
        salesCount: number;
        revenue: number;
        trend: number;
    }[];
}

export interface CohortRow {
    cohort: string;
    size: number;
    weeks: (number | null)[];
}

export interface TrackMatrixRow {
    id: string;
    track: string;
    tag: string;
    enrolled: number;
    activeRate: number;
    completionRate: number;
    avgScore: number;
    conversionRate: number;
    revenue: number;
    growth: number;
}

export interface ChannelFunnelRow {
    channel: string;
    visitors: number;
    signups: number;
    paid: number;
    conversionRate: number;
    cac: number;
    color: string;
}

export interface ActivityFeedItem {
    id: string;
    type: 'enrollment' | 'order' | 'signup' | 'coupon';
    title: string;
    subtitle: string;
    amount?: string;
    timeAgo: string;
}

export const TIMEFRAME_DATASETS: Record<TimeframeKey, TimeframeDataset> = {
    '7d': {
        label: 'Last 7 Days',
        kpis: {
            totalRevenue: 184600,
            revenueDelta: 14.2,
            activeLearners: 3420,
            learnersDelta: 9.8,
            paidOrdersCount: 148,
            ordersDelta: 11.4,
            completionRate: 78.4,
            conversionRate: 4.8,
            conversionDelta: 0.6,
            avgOrderValue: 1247,
            sparklines: {
                revenue: [21, 24, 22, 28, 31, 29, 36],
                learners: [410, 445, 430, 490, 512, 540, 593],
                orders: [16, 19, 18, 22, 24, 21, 28],
                conversion: [4.1, 4.3, 4.2, 4.5, 4.6, 4.7, 4.8],
            },
        },
        revenueCategories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        revenueSeries: [
            { name: 'Course Revenue', data: [14200, 16800, 15400, 19500, 21800, 24900, 27400] },
            { name: 'Store Revenue', data: [6800, 7400, 6900, 8200, 9100, 10200, 11800] },
            { name: 'Target Baseline', data: [19000, 20000, 20500, 22000, 23500, 25000, 26000] },
        ],
        engagementCategories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        engagementSeries: [
            { name: 'Course Enrollments', data: [12, 15, 13, 18, 21, 24, 26] },
            { name: 'Store Orders', data: [4, 5, 5, 6, 7, 8, 9] },
        ],
        categoryLabels: ['IIT JEE', 'NEET UG', 'UPSC CSE', 'Coding & AI', 'Student Store'],
        categorySeries: [42, 29, 14, 18, 15],
        topItems: [
            { id: 'd1', type: 'Course', title: 'Mechanics & Rotational Dynamics Masterclass', category: 'IIT JEE', price: 2499, salesCount: 44, revenue: 109956, trend: 18 },
            { id: 'd2', type: 'Course', title: 'Organic Chemistry Reaction Mechanisms', category: 'NEET UG', price: 1999, salesCount: 38, revenue: 75962, trend: 12 },
            { id: 'd3', type: 'Product', title: 'EduSimulate Stylus & Study Pad Bundle', category: 'Student Gear', price: 3499, salesCount: 21, revenue: 73479, trend: 24 },
            { id: 'd4', type: 'Course', title: 'Full-Stack React & System Design Lab', category: 'Coding & AI', price: 2999, salesCount: 19, revenue: 56981, trend: 9 },
            { id: 'd5', type: 'Product', title: 'ANC Study Headphones Pro', category: 'Audio', price: 4299, salesCount: 14, revenue: 60186, trend: -3 },
        ],
    },
    '30d': {
        label: 'Last 30 Days',
        kpis: {
            totalRevenue: 742800,
            revenueDelta: 19.6,
            activeLearners: 12840,
            learnersDelta: 15.1,
            paidOrdersCount: 584,
            ordersDelta: 16.8,
            completionRate: 76.2,
            conversionRate: 5.1,
            conversionDelta: 0.9,
            avgOrderValue: 1272,
            sparklines: {
                revenue: [132, 158, 174, 210, 224, 248],
                learners: [1720, 1890, 2040, 2210, 2410, 2570],
                orders: [78, 86, 94, 102, 108, 116],
                conversion: [4.2, 4.4, 4.5, 4.8, 5.0, 5.1],
            },
        },
        revenueCategories: ['W1', 'W2', 'W3', 'W4', 'W5', 'Current'],
        revenueSeries: [
            { name: 'Course Revenue', data: [84000, 96000, 104000, 118000, 129000, 146000] },
            { name: 'Store Revenue', data: [28000, 32000, 35500, 41000, 46000, 54000] },
            { name: 'Target Baseline', data: [100000, 110000, 120000, 130000, 145000, 160000] },
        ],
        engagementCategories: ['W1', 'W2', 'W3', 'W4', 'W5', 'Current'],
        engagementSeries: [
            { name: 'Course Enrollments', data: [62, 74, 81, 92, 98, 114] },
            { name: 'Store Orders', data: [19, 24, 26, 31, 34, 41] },
        ],
        categoryLabels: ['IIT JEE', 'NEET UG', 'UPSC CSE', 'Coding & AI', 'Student Store'],
        categorySeries: [164, 132, 68, 94, 126],
        topItems: [
            { id: 'd1', type: 'Course', title: 'Advanced Calculus & Limits Simulator', category: 'IIT JEE', price: 2499, salesCount: 148, revenue: 369852, trend: 22 },
            { id: 'd2', type: 'Course', title: 'Human Physiology 3D Interactive Lab', category: 'NEET UG', price: 2199, salesCount: 121, revenue: 266079, trend: 17 },
            { id: 'd3', type: 'Product', title: 'Redmi Pad Pro 5G Study Edition', category: 'Study Tablets', price: 21999, salesCount: 18, revenue: 395982, trend: 31 },
            { id: 'd4', type: 'Course', title: 'Indian Polity & Governance Sprint', category: 'UPSC CSE', price: 1799, salesCount: 86, revenue: 154714, trend: 8 },
            { id: 'd5', type: 'Product', title: 'JBL Live 660NC Focus Headphones', category: 'Audio', price: 5499, salesCount: 39, revenue: 214461, trend: 14 },
        ],
    },
    '6m': {
        label: 'Last 6 Months',
        kpis: {
            totalRevenue: 4185000,
            revenueDelta: 24.8,
            activeLearners: 48620,
            learnersDelta: 21.3,
            paidOrdersCount: 3140,
            ordersDelta: 18.9,
            completionRate: 74.9,
            conversionRate: 4.9,
            conversionDelta: 1.1,
            avgOrderValue: 1332,
            sparklines: {
                revenue: [480, 560, 620, 710, 845, 970],
                learners: [6100, 6900, 7400, 8300, 9400, 10520],
                orders: [390, 440, 485, 540, 610, 675],
                conversion: [3.8, 4.0, 4.3, 4.5, 4.7, 4.9],
            },
        },
        revenueCategories: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        revenueSeries: [
            { name: 'Course Revenue', data: [340000, 395000, 438000, 502000, 598000, 684000] },
            { name: 'Store Revenue', data: [140000, 165000, 182000, 208000, 247000, 286000] },
            { name: 'Target Baseline', data: [450000, 500000, 560000, 620000, 700000, 780000] },
        ],
        engagementCategories: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        engagementSeries: [
            { name: 'Course Enrollments', data: [295, 338, 372, 415, 468, 520] },
            { name: 'Store Orders', data: [95, 102, 113, 125, 142, 155] },
        ],
        categoryLabels: ['IIT JEE', 'NEET UG', 'UPSC CSE', 'Coding & AI', 'Student Store'],
        categorySeries: [920, 780, 410, 490, 540],
        topItems: [
            { id: 'd1', type: 'Course', title: 'Complete JEE Physics Simulation Bundle', category: 'IIT JEE', price: 3499, salesCount: 612, revenue: 2141388, trend: 26 },
            { id: 'd2', type: 'Course', title: 'NEET Biology Visual Memory Vault', category: 'NEET UG', price: 2499, salesCount: 540, revenue: 1349460, trend: 19 },
            { id: 'd3', type: 'Course', title: 'DSA & Coding Interview Visualizer', category: 'Coding & AI', price: 2999, salesCount: 388, revenue: 1163612, trend: 29 },
            { id: 'd4', type: 'Product', title: 'iPad 10th Gen + Pencil Student Combo', category: 'Study Tablets', price: 42800, salesCount: 42, revenue: 1797600, trend: 15 },
            { id: 'd5', type: 'Product', title: 'Ergonomic Study Desk Lamp + Stand', category: 'Accessories', price: 1899, salesCount: 285, revenue: 541215, trend: 11 },
        ],
    },
    '1y': {
        label: 'Last 12 Months',
        kpis: {
            totalRevenue: 7940000,
            revenueDelta: 32.4,
            activeLearners: 92400,
            learnersDelta: 27.9,
            paidOrdersCount: 5980,
            ordersDelta: 24.5,
            completionRate: 76.8,
            conversionRate: 5.2,
            conversionDelta: 1.4,
            avgOrderValue: 1328,
            sparklines: {
                revenue: [420, 510, 590, 640, 720, 810, 910, 1080],
                learners: [5200, 5900, 6400, 7100, 7900, 8800, 9700, 11200],
                orders: [310, 360, 410, 450, 510, 570, 630, 740],
                conversion: [3.6, 3.9, 4.1, 4.3, 4.6, 4.8, 5.0, 5.2],
            },
        },
        revenueCategories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        revenueSeries: [
            { name: 'Course Revenue', data: [290000, 325000, 360000, 390000, 425000, 460000, 495000, 540000, 585000, 640000, 710000, 780000] },
            { name: 'Store Revenue', data: [105000, 118000, 129000, 142000, 155000, 169000, 182000, 198000, 214000, 236000, 268000, 294000] },
            { name: 'Target Baseline', data: [370000, 400000, 440000, 480000, 520000, 560000, 600000, 650000, 700000, 760000, 830000, 900000] },
        ],
        engagementCategories: ['Q1', 'Q2', 'Q3', 'Q4'],
        engagementSeries: [
            { name: 'Course Enrollments', data: [890, 1120, 1340, 1590] },
            { name: 'Store Orders', data: [240, 310, 385, 465] },
        ],
        categoryLabels: ['IIT JEE', 'NEET UG', 'UPSC CSE', 'Coding & AI', 'Student Store'],
        categorySeries: [1840, 1510, 790, 960, 880],
        topItems: [
            { id: 'd1', type: 'Course', title: 'Complete JEE Physics Simulation Bundle', category: 'IIT JEE', price: 3499, salesCount: 1290, revenue: 4513710, trend: 34 },
            { id: 'd2', type: 'Course', title: 'NEET Biology Visual Memory Vault', category: 'NEET UG', price: 2499, salesCount: 1085, revenue: 2711415, trend: 28 },
            { id: 'd3', type: 'Course', title: 'Full-Stack React & System Design Lab', category: 'Coding & AI', price: 2999, salesCount: 742, revenue: 2225258, trend: 31 },
            { id: 'd4', type: 'Product', title: 'iPad 10th Gen + Pencil Student Combo', category: 'Study Tablets', price: 42800, salesCount: 84, revenue: 3595200, trend: 19 },
            { id: 'd5', type: 'Course', title: 'UPSC CSAT & Polity Complete Pack', category: 'UPSC CSE', price: 1799, salesCount: 635, revenue: 1142365, trend: 14 },
        ],
    },
};

export const WEEKLY_ACTIVITY_HEATMAP: { name: string; data: { x: string; y: number }[] }[] = [
    {
        name: 'Sun',
        data: [
            { x: '6–9 AM', y: 38 }, { x: '9–12 PM', y: 74 }, { x: '12–3 PM', y: 66 },
            { x: '3–6 PM', y: 82 }, { x: '6–9 PM', y: 94 }, { x: '9–12 AM', y: 88 }, { x: '12–3 AM', y: 41 },
        ],
    },
    {
        name: 'Sat',
        data: [
            { x: '6–9 AM', y: 44 }, { x: '9–12 PM', y: 81 }, { x: '12–3 PM', y: 73 },
            { x: '3–6 PM', y: 86 }, { x: '6–9 PM', y: 96 }, { x: '9–12 AM', y: 84 }, { x: '12–3 AM', y: 37 },
        ],
    },
    {
        name: 'Fri',
        data: [
            { x: '6–9 AM', y: 31 }, { x: '9–12 PM', y: 58 }, { x: '12–3 PM', y: 49 },
            { x: '3–6 PM', y: 68 }, { x: '6–9 PM', y: 89 }, { x: '9–12 AM', y: 79 }, { x: '12–3 AM', y: 28 },
        ],
    },
    {
        name: 'Thu',
        data: [
            { x: '6–9 AM', y: 35 }, { x: '9–12 PM', y: 61 }, { x: '12–3 PM', y: 52 },
            { x: '3–6 PM', y: 71 }, { x: '6–9 PM', y: 92 }, { x: '9–12 AM', y: 83 }, { x: '12–3 AM', y: 24 },
        ],
    },
    {
        name: 'Wed',
        data: [
            { x: '6–9 AM', y: 33 }, { x: '9–12 PM', y: 59 }, { x: '12–3 PM', y: 48 },
            { x: '3–6 PM', y: 69 }, { x: '6–9 PM', y: 90 }, { x: '9–12 AM', y: 85 }, { x: '12–3 AM', y: 22 },
        ],
    },
    {
        name: 'Tue',
        data: [
            { x: '6–9 AM', y: 29 }, { x: '9–12 PM', y: 54 }, { x: '12–3 PM', y: 46 },
            { x: '3–6 PM', y: 65 }, { x: '6–9 PM', y: 88 }, { x: '9–12 AM', y: 81 }, { x: '12–3 AM', y: 19 },
        ],
    },
    {
        name: 'Mon',
        data: [
            { x: '6–9 AM', y: 27 }, { x: '9–12 PM', y: 52 }, { x: '12–3 PM', y: 44 },
            { x: '3–6 PM', y: 63 }, { x: '6–9 PM', y: 85 }, { x: '9–12 AM', y: 76 }, { x: '12–3 AM', y: 18 },
        ],
    },
];

export const COHORT_RETENTION_MATRIX: CohortRow[] = [
    { cohort: 'Nov W1', size: 1240, weeks: [100, 82, 71, 64, 59, 55] },
    { cohort: 'Nov W2', size: 1385, weeks: [100, 84, 74, 67, 62, null] },
    { cohort: 'Nov W3', size: 1510, weeks: [100, 86, 76, 70, null, null] },
    { cohort: 'Nov W4', size: 1620, weeks: [100, 88, 79, null, null, null] },
    { cohort: 'Dec W1', size: 1790, weeks: [100, 90, null, null, null, null] },
    { cohort: 'Dec W2', size: 1945, weeks: [100, null, null, null, null, null] },
];

export const TRACK_PERFORMANCE_MATRIX: TrackMatrixRow[] = [
    {
        id: 'jee',
        track: 'IIT JEE Physics & Maths',
        tag: 'Flagship',
        enrolled: 18420,
        activeRate: 84.2,
        completionRate: 76.5,
        avgScore: 81.4,
        conversionRate: 6.4,
        revenue: 1642000,
        growth: 24.1,
    },
    {
        id: 'neet',
        track: 'NEET UG Biology & Chem',
        tag: 'High Growth',
        enrolled: 15280,
        activeRate: 81.7,
        completionRate: 79.1,
        avgScore: 84.0,
        conversionRate: 5.9,
        revenue: 1284000,
        growth: 19.8,
    },
    {
        id: 'coding',
        track: 'Coding, AI & System Design',
        tag: 'Labs',
        enrolled: 9640,
        activeRate: 78.9,
        completionRate: 72.4,
        avgScore: 79.6,
        conversionRate: 5.1,
        revenue: 745000,
        growth: 28.6,
    },
    {
        id: 'upsc',
        track: 'UPSC CSE Foundation',
        tag: 'Steady',
        enrolled: 6810,
        activeRate: 73.4,
        completionRate: 68.2,
        avgScore: 74.8,
        conversionRate: 4.1,
        revenue: 418000,
        growth: 11.2,
    },
    {
        id: 'store',
        track: 'Student Gear & Hardware',
        tag: 'Commerce',
        enrolled: 5190,
        activeRate: 69.5,
        completionRate: 94.8,
        avgScore: 92.0,
        conversionRate: 3.7,
        revenue: 1096000,
        growth: 21.5,
    },
];

export const TRACK_RADAR_SERIES = [
    { name: 'Current Quarter', data: [91, 86, 82, 88, 79, 93] },
    { name: 'Previous Quarter', data: [78, 74, 71, 79, 68, 84] },
];

export const TRACK_RADAR_CATEGORIES = [
    'Video Engagement',
    'Quiz Mastery',
    '3D Lab Usage',
    'Completion',
    'Peer Forum',
    'CSAT Score',
];

export const GOAL_GAUGE_ITEMS = [
    { label: 'Q4 Revenue Goal', value: 86, color: '#2b83c6', target: '₹9.2M' },
    { label: 'Course Completion', value: 78, color: '#10b981', target: '80% goal' },
    { label: 'Support SLA (<2h)', value: 94, color: '#8b5cf6', target: '95% goal' },
];

export const CHANNEL_FUNNEL_MATRIX: ChannelFunnelRow[] = [
    { channel: 'YouTube Lectures', visitors: 42800, signups: 6420, paid: 1156, conversionRate: 2.7, cac: 112, color: '#ef4444' },
    { channel: 'Organic Search (SEO)', visitors: 36400, signups: 5180, paid: 984, conversionRate: 2.7, cac: 64, color: '#10b981' },
    { channel: 'Student Referrals', visitors: 14900, signups: 3420, paid: 812, conversionRate: 5.4, cac: 85, color: '#26b1d3' },
    { channel: 'Direct & Bookmarks', visitors: 19200, signups: 2680, paid: 540, conversionRate: 2.8, cac: 0, color: '#3b82f6' },
    { channel: 'Performance Ads', visitors: 22100, signups: 2210, paid: 418, conversionRate: 1.9, cac: 340, color: '#f59e0b' },
];

export const RECENT_ACTIVITY_FEED: ActivityFeedItem[] = [
    {
        id: 'act-1',
        type: 'enrollment',
        title: 'Aarav S. enrolled in Complete JEE Physics Bundle',
        subtitle: 'UPI • Razorpay verified',
        amount: '₹3,499',
        timeAgo: '4m ago',
    },
    {
        id: 'act-2',
        type: 'order',
        title: 'Order #ES-4819 placed — Redmi Pad Pro 5G',
        subtitle: 'Ludhiana Hub • Prepaid',
        amount: '₹21,999',
        timeAgo: '18m ago',
    },
    {
        id: 'act-3',
        type: 'coupon',
        title: 'Coupon TOPPER20 redeemed (3rd use today)',
        subtitle: 'Applied on NEET Biology Visual Vault',
        amount: '-₹500',
        timeAgo: '37m ago',
    },
    {
        id: 'act-4',
        type: 'signup',
        title: '14 new verified student accounts registered',
        subtitle: 'YouTube & Referral traffic spike',
        timeAgo: '1h ago',
    },
    {
        id: 'act-5',
        type: 'enrollment',
        title: 'Diya K. completed 100% of Limits & Continuity',
        subtitle: 'Certificate issued • 94% quiz score',
        timeAgo: '2h ago',
    },
];
