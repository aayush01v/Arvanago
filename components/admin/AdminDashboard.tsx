import React, { useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import {
    Activity,
    ArrowUpDown,
    Award,
    BookOpen,
    CheckCircle2,
    Database,
    IndianRupee,
    ShoppingBag,
    ShoppingCart,
    Sparkles,
    Tag,
    Target,
    TrendingDown,
    TrendingUp,
    UserPlus,
    Users,
    Zap,
} from 'lucide-react';
import type { AdminStats } from '../../hooks/useAdminStats';
import {
    AdminTab,
    CHANNEL_FUNNEL_MATRIX,
    COHORT_RETENTION_MATRIX,
    GOAL_GAUGE_ITEMS,
    RECENT_ACTIVITY_FEED,
    TIMEFRAME_DATASETS,
    TRACK_PERFORMANCE_MATRIX,
    TRACK_RADAR_CATEGORIES,
    TRACK_RADAR_SERIES,
    TimeframeKey,
    TrackMatrixRow,
    WEEKLY_ACTIVITY_HEATMAP,
} from './adminAnalyticsData';

interface AdminDashboardProps {
    stats: AdminStats;
    onNavigateTab: (tab: AdminTab) => void;
}

type SortKey = 'enrolled' | 'activeRate' | 'completionRate' | 'avgScore' | 'conversionRate' | 'revenue' | 'growth';

const formatInr = (value: number): string => `₹${Math.round(value).toLocaleString('en-IN')}`;

const getRetentionCellClass = (val: number | null): string => {
    if (val === null) return 'bg-white/[0.02] text-slate-600 border-white/[0.04]';
    if (val >= 90) return 'bg-emerald-500/25 text-emerald-200 border-emerald-400/30';
    if (val >= 75) return 'bg-cyan-500/20 text-cyan-200 border-cyan-400/25';
    if (val >= 65) return 'bg-blue-500/20 text-blue-200 border-blue-400/25';
    return 'bg-indigo-500/15 text-indigo-200 border-indigo-400/20';
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ stats, onNavigateTab }) => {
    const hasLiveData = stats.totalRevenue > 0 || stats.mostSoldItems.length > 0;
    const [dataMode, setDataMode] = useState<'sample' | 'live'>(() => (hasLiveData ? 'live' : 'sample'));
    const [timeframe, setTimeframe] = useState<TimeframeKey>('6m');
    const [sortKey, setSortKey] = useState<SortKey>('revenue');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

    const dataset = TIMEFRAME_DATASETS[timeframe];
    const isSample = dataMode === 'sample';

    const displayRevenue = isSample ? dataset.kpis.totalRevenue : stats.totalRevenue;
    const displayCustomers = isSample ? dataset.kpis.activeLearners : stats.numberOfCustomers;
    const displayOrders = isSample ? dataset.kpis.paidOrdersCount : stats.topCoursesCount + stats.topProductsCount;
    const displayCompletion = isSample ? dataset.kpis.completionRate : 76.4;
    const displayConversion = isSample ? dataset.kpis.conversionRate : 4.6;

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
        } else {
            setSortKey(key);
            setSortDir('desc');
        }
    };

    const sortedTracks = useMemo(() => {
        return [...TRACK_PERFORMANCE_MATRIX].sort((a, b) => {
            const diff = a[sortKey] - b[sortKey];
            return sortDir === 'desc' ? -diff : diff;
        });
    }, [sortKey, sortDir]);

    const sparklineOptions = useMemo(() => {
        const build = (color: string): ApexOptions => ({
            chart: {
                type: 'area',
                sparkline: { enabled: true },
                background: 'transparent',
                animations: { enabled: true, speed: 500 },
            },
            stroke: { curve: 'smooth', width: 2 },
            colors: [color],
            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.4,
                    opacityTo: 0.0,
                    stops: [0, 100],
                },
            },
            tooltip: {
                theme: 'dark',
                fixed: { enabled: false },
                x: { show: false },
                y: { title: { formatter: () => '' } },
                marker: { show: false },
            },
        });

        return {
            revenue: build('#2b83c6'),
            learners: build('#26b1d3'),
            orders: build('#10b981'),
            conversion: build('#8b5cf6'),
        };
    }, []);

    const revenueChartOptions: ApexOptions = useMemo(
        () => ({
            chart: {
                type: 'area',
                toolbar: { show: false },
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
            },
            colors: ['#2b83c6', '#26b1d3', '#94a3b8'],
            dataLabels: { enabled: false },
            stroke: {
                curve: 'smooth',
                width: [2.5, 2.5, 1.75],
                dashArray: [0, 0, 5],
            },
            xaxis: {
                categories: isSample ? dataset.revenueCategories : stats.revenueCategories,
                labels: { style: { colors: '#94a3b8', fontSize: '12px' } },
                axisBorder: { show: false },
                axisTicks: { show: false },
            },
            yaxis: {
                labels: {
                    style: { colors: '#94a3b8', fontSize: '12px' },
                    formatter: (val: number) => (val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`),
                },
            },
            grid: {
                borderColor: 'rgba(148, 163, 184, 0.1)',
                strokeDashArray: 4,
            },
            theme: { mode: 'dark' },
            fill: {
                type: ['gradient', 'gradient', 'solid'],
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.35,
                    opacityTo: 0.02,
                    stops: [0, 95, 100],
                },
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: (val: number) => formatInr(val),
                },
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                labels: { colors: '#cbd5e1' },
            },
        }),
        [isSample, dataset.revenueCategories, stats.revenueCategories]
    );

    const activeCategoryLabels = isSample ? dataset.categoryLabels : stats.categoryLabels;
    const activeCategorySeries = isSample ? dataset.categorySeries : stats.categorySeries;
    const categoryTotal = activeCategorySeries.reduce((sum, n) => sum + n, 0);

    const categoryChartOptions: ApexOptions = useMemo(
        () => ({
            chart: {
                type: 'donut',
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
            },
            labels: activeCategoryLabels,
            colors: ['#2b83c6', '#10b981', '#8b5cf6', '#26b1d3', '#f59e0b'],
            stroke: { show: true, colors: ['#0b1120'], width: 2 },
            dataLabels: { enabled: false },
            legend: { show: false },
            theme: { mode: 'dark' },
            plotOptions: {
                pie: {
                    donut: {
                        size: '72%',
                        labels: {
                            show: true,
                            total: {
                                show: true,
                                label: isSample ? 'Total Units' : 'Paid Items',
                                color: '#94a3b8',
                                fontSize: '12px',
                                formatter: (w) =>
                                    w.globals.seriesTotals
                                        .reduce((a: number, b: number) => a + b, 0)
                                        .toLocaleString('en-IN'),
                            },
                            value: {
                                color: '#f8fafc',
                                fontSize: '22px',
                                fontWeight: 700,
                            },
                        },
                    },
                },
            },
            tooltip: { theme: 'dark' },
        }),
        [activeCategoryLabels, isSample]
    );

    const engagementBarOptions: ApexOptions = useMemo(
        () => ({
            chart: {
                type: 'bar',
                stacked: true,
                toolbar: { show: false },
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
            },
            colors: ['#2b83c6', '#10b981'],
            plotOptions: {
                bar: {
                    horizontal: false,
                    borderRadius: 5,
                    columnWidth: '52%',
                },
            },
            dataLabels: { enabled: false },
            xaxis: {
                categories: dataset.engagementCategories,
                labels: { style: { colors: '#94a3b8', fontSize: '11px' } },
                axisBorder: { show: false },
                axisTicks: { show: false },
            },
            yaxis: {
                labels: { style: { colors: '#94a3b8', fontSize: '11px' } },
            },
            grid: {
                borderColor: 'rgba(148, 163, 184, 0.1)',
                strokeDashArray: 4,
            },
            legend: {
                position: 'top',
                horizontalAlign: 'left',
                labels: { colors: '#cbd5e1' },
            },
            theme: { mode: 'dark' },
            tooltip: { theme: 'dark' },
        }),
        [dataset.engagementCategories]
    );

    const radarOptions: ApexOptions = useMemo(
        () => ({
            chart: {
                type: 'radar',
                toolbar: { show: false },
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
            },
            colors: ['#26b1d3', '#8b5cf6'],
            stroke: { width: 2 },
            fill: { opacity: [0.28, 0.15] },
            markers: { size: 3 },
            xaxis: {
                categories: TRACK_RADAR_CATEGORIES,
                labels: {
                    style: {
                        colors: Array(TRACK_RADAR_CATEGORIES.length).fill('#94a3b8'),
                        fontSize: '11px',
                    },
                },
            },
            yaxis: {
                show: false,
                min: 40,
                max: 100,
            },
            plotOptions: {
                radar: {
                    polygons: {
                        strokeColors: 'rgba(148, 163, 184, 0.15)',
                        connectorColors: 'rgba(148, 163, 184, 0.15)',
                    },
                },
            },
            legend: {
                position: 'bottom',
                labels: { colors: '#cbd5e1' },
            },
            theme: { mode: 'dark' },
            tooltip: { theme: 'dark' },
        }),
        []
    );

    const radialGoalOptions: ApexOptions = useMemo(
        () => ({
            chart: {
                type: 'radialBar',
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
            },
            colors: GOAL_GAUGE_ITEMS.map((g) => g.color),
            plotOptions: {
                radialBar: {
                    hollow: { size: '38%' },
                    track: {
                        background: 'rgba(148, 163, 184, 0.12)',
                        strokeWidth: '100%',
                    },
                    dataLabels: {
                        name: { fontSize: '12px', color: '#94a3b8', offsetY: -4 },
                        value: {
                            fontSize: '18px',
                            fontWeight: 700,
                            color: '#f8fafc',
                            offsetY: 4,
                            formatter: (val: number) => `${val}%`,
                        },
                        total: {
                            show: true,
                            label: 'Overall',
                            color: '#94a3b8',
                            fontSize: '11px',
                            formatter: () => '86%',
                        },
                    },
                },
            },
            labels: GOAL_GAUGE_ITEMS.map((g) => g.label),
            stroke: { lineCap: 'round' },
            theme: { mode: 'dark' },
        }),
        []
    );

    const heatmapOptions: ApexOptions = useMemo(
        () => ({
            chart: {
                type: 'heatmap',
                toolbar: { show: false },
                background: 'transparent',
                fontFamily: 'Inter, sans-serif',
            },
            dataLabels: {
                enabled: true,
                style: { fontSize: '11px', colors: ['#e2e8f0'] },
            },
            stroke: { width: 2, colors: ['#0d1526'] },
            plotOptions: {
                heatmap: {
                    radius: 6,
                    enableShades: false,
                    colorScale: {
                        ranges: [
                            { from: 0, to: 35, name: 'Low', color: '#1e293b' },
                            { from: 36, to: 60, name: 'Moderate', color: '#1d4ed8' },
                            { from: 61, to: 82, name: 'High', color: '#0284c7' },
                            { from: 83, to: 100, name: 'Peak', color: '#10b981' },
                        ],
                    },
                },
            },
            xaxis: {
                labels: { style: { colors: '#94a3b8', fontSize: '11px' } },
                axisBorder: { show: false },
                axisTicks: { show: false },
            },
            yaxis: {
                labels: { style: { colors: '#cbd5e1', fontSize: '12px' } },
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                labels: { colors: '#cbd5e1' },
            },
            theme: { mode: 'dark' },
            tooltip: {
                theme: 'dark',
                y: { formatter: (val: number) => `${val}% active intensity` },
            },
        }),
        []
    );

    const topItemsList = useMemo(() => {
        if (!isSample && stats.mostSoldItems.length > 0) {
            return stats.mostSoldItems.map((item) => ({
                id: item.id,
                type: item.type as 'Course' | 'Product',
                title: item.title,
                category: item.category,
                price: Number(item.price || 0),
                salesCount: Number(item.salesCount || 0),
                revenue: Number(item.price || 0) * Number(item.salesCount || 0),
                trend: 12,
                thumbnail: item.thumbnail as string | undefined,
            }));
        }
        if (!isSample) return [];
        return dataset.topItems.map((item) => ({ ...item, thumbnail: undefined }));
    }, [isSample, stats.mostSoldItems, dataset.topItems]);

    const donutPalette = ['#2b83c6', '#10b981', '#8b5cf6', '#26b1d3', '#f59e0b'];

    return (
        <div className="space-y-6">
            {/* Control Strip: Mode + Timeframe + Quick Actions */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-md">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center p-1 rounded-xl bg-black/40 border border-white/[0.08]">
                        <button
                            type="button"
                            onClick={() => setDataMode('sample')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                isSample
                                    ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/30'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            Sample Analytics
                        </button>
                        <button
                            type="button"
                            onClick={() => setDataMode('live')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                !isSample
                                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Database className="w-3.5 h-3.5" />
                            Live Firestore
                        </button>
                    </div>

                    <div className="inline-flex items-center p-1 rounded-xl bg-black/40 border border-white/[0.08]">
                        {(['7d', '30d', '6m', '1y'] as TimeframeKey[]).map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setTimeframe(key)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium uppercase tracking-wide transition-all ${
                                    timeframe === key
                                        ? 'bg-white/10 text-white border border-white/10'
                                        : 'text-slate-400 hover:text-white border border-transparent'
                                }`}
                            >
                                {key}
                            </button>
                        ))}
                    </div>

                    <span className="text-xs text-slate-400 hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.06]">
                        <span className={`w-1.5 h-1.5 rounded-full ${isSample ? 'bg-cyan-400' : 'bg-emerald-400 animate-pulse'}`} />
                        {isSample ? `Previewing ${dataset.label} mock data` : 'Connected to live Firestore'}
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onNavigateTab('courses')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition-colors"
                    >
                        <BookOpen className="w-3.5 h-3.5 text-brand-secondary" />
                        Courses
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigateTab('store')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition-colors"
                    >
                        <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                        Store
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigateTab('coupons')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition-colors"
                    >
                        <Tag className="w-3.5 h-3.5 text-amber-400" />
                        Coupons
                    </button>
                    <button
                        type="button"
                        onClick={() => onNavigateTab('users')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition-colors"
                    >
                        <Users className="w-3.5 h-3.5 text-purple-400" />
                        Users
                    </button>
                </div>
            </div>

            {/* KPI Cards with Micro Sparklines */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/[0.08] hover:border-brand-primary/40 transition-colors flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">Total Revenue</p>
                            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
                                {formatInr(displayRevenue)}
                            </p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-brand-primary/15 border border-brand-primary/25 text-brand-secondary">
                            <IndianRupee className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="h-11 -mx-1">
                        <ReactApexChart
                            options={sparklineOptions.revenue}
                            series={[{ data: dataset.kpis.sparklines.revenue }]}
                            type="area"
                            height={44}
                        />
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.06]">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{isSample ? dataset.kpis.revenueDelta : (stats.revenueChangePercent ?? 0).toFixed(1)}%
                        </span>
                        <span className="text-slate-400 tabular-nums">AOV {formatInr(dataset.kpis.avgOrderValue)}</span>
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/[0.08] hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
                                {isSample ? 'Active Learners' : 'Unique Customers'}
                            </p>
                            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
                                {displayCustomers.toLocaleString('en-IN')}
                            </p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-400">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="h-11 -mx-1">
                        <ReactApexChart
                            options={sparklineOptions.learners}
                            series={[{ data: dataset.kpis.sparklines.learners }]}
                            type="area"
                            height={44}
                        />
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.06]">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{dataset.kpis.learnersDelta}%
                        </span>
                        <span className="text-slate-400">DAU/MAU 41%</span>
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/[0.08] hover:border-emerald-500/40 transition-colors flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
                                {isSample ? 'Paid Orders & Seats' : 'Active Paid SKUs'}
                            </p>
                            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
                                {displayOrders.toLocaleString('en-IN')}
                            </p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="h-11 -mx-1">
                        <ReactApexChart
                            options={sparklineOptions.orders}
                            series={[{ data: dataset.kpis.sparklines.orders }]}
                            type="area"
                            height={44}
                        />
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.06]">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{dataset.kpis.ordersDelta}%
                        </span>
                        <span className="text-slate-400 tabular-nums">
                            {stats.topCoursesCount} courses • {stats.topProductsCount} items
                        </span>
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900/70 border border-white/[0.08] hover:border-purple-500/40 transition-colors flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">Checkout Conversion</p>
                            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
                                {displayConversion}%
                            </p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/25 text-purple-400">
                            <Target className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="h-11 -mx-1">
                        <ReactApexChart
                            options={sparklineOptions.conversion}
                            series={[{ data: dataset.kpis.sparklines.conversion }]}
                            type="area"
                            height={44}
                        />
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.06]">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{dataset.kpis.conversionDelta} pts
                        </span>
                        <span className="text-slate-400 tabular-nums">Completion {displayCompletion}%</span>
                    </div>
                </div>
            </div>

            {/* Row 2: Revenue Area Chart + Category Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div>
                            <h3 className="text-white text-base font-semibold">Revenue vs Target Trend</h3>
                            <p className="text-xs text-slate-400">Course subscriptions, student store gear, and forecast baseline</p>
                        </div>
                        <span className="text-xs px-2.5 py-1 rounded-full bg-brand-primary/15 text-brand-secondary border border-brand-primary/25 self-start sm:self-auto">
                            {isSample ? dataset.label : 'Last 6 Months (Live)'}
                        </span>
                    </div>
                    <div className="min-h-[300px]">
                        <ReactApexChart
                            options={revenueChartOptions}
                            series={isSample ? dataset.revenueSeries : stats.revenueSeries}
                            type="area"
                            height={300}
                        />
                    </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-white text-base font-semibold">Category Sales Share</h3>
                        <p className="text-xs text-slate-400 mb-3">Distribution across learning tracks & store</p>
                    </div>

                    {categoryTotal > 0 ? (
                        <>
                            <div className="flex items-center justify-center my-1">
                                <ReactApexChart
                                    options={categoryChartOptions}
                                    series={activeCategorySeries}
                                    type="donut"
                                    height={220}
                                />
                            </div>
                            <div className="space-y-2 mt-2 pt-3 border-t border-white/[0.06]">
                                {activeCategoryLabels.map((label, idx) => {
                                    const val = activeCategorySeries[idx] || 0;
                                    const pct = categoryTotal > 0 ? Math.round((val / categoryTotal) * 100) : 0;
                                    return (
                                        <div key={label} className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2 text-slate-300">
                                                <span
                                                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                                    style={{ backgroundColor: donutPalette[idx % donutPalette.length] }}
                                                />
                                                <span>{label}</span>
                                            </div>
                                            <div className="flex items-center gap-2 tabular-nums">
                                                <span className="text-slate-400">{val.toLocaleString('en-IN')}</span>
                                                <span className="text-white font-medium w-9 text-right">{pct}%</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-3">
                            <p className="text-sm text-slate-400">No paid orders recorded in Firestore yet.</p>
                            <button
                                type="button"
                                onClick={() => setDataMode('sample')}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-brand-primary/20 text-brand-secondary border border-brand-primary/30 hover:bg-brand-primary/30 transition-colors"
                            >
                                Preview Sample Breakdown
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Row 3: Multi-Chart Analytics (Bar + Radar + Radial Gauges) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h3 className="text-white text-base font-semibold">Enrollments & Store Orders</h3>
                            <p className="text-xs text-slate-400">Stacked transaction volume ({dataset.label})</p>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-400 border border-white/[0.06]">
                            Sample
                        </span>
                    </div>
                    <ReactApexChart options={engagementBarOptions} series={dataset.engagementSeries} type="bar" height={270} />
                </div>

                <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-2">
                        <div>
                            <h3 className="text-white text-base font-semibold">Platform Mastery Radar</h3>
                            <p className="text-xs text-slate-400">Quarter-over-quarter quality index</p>
                        </div>
                        <Award className="w-4 h-4 text-cyan-400" />
                    </div>
                    <ReactApexChart options={radarOptions} series={TRACK_RADAR_SERIES} type="radar" height={275} />
                </div>

                <div className="lg:col-span-3 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm flex flex-col justify-between">
                    <div>
                        <h3 className="text-white text-base font-semibold">Targets & SLA Gauges</h3>
                        <p className="text-xs text-slate-400">OKR completion status</p>
                    </div>
                    <ReactApexChart
                        options={radialGoalOptions}
                        series={GOAL_GAUGE_ITEMS.map((g) => g.value)}
                        type="radialBar"
                        height={215}
                    />
                    <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                        {GOAL_GAUGE_ITEMS.map((g) => (
                            <div key={g.label} className="flex items-center justify-between text-xs">
                                <span className="flex items-center gap-2 text-slate-300">
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: g.color }} />
                                    {g.label}
                                </span>
                                <span className="text-slate-400 tabular-nums">
                                    <strong className="text-white">{g.value}%</strong> ({g.target})
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Row 4: Matrices — Weekly Activity Heatmap + Cohort Retention Matrix */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                            <h3 className="text-white text-base font-semibold flex items-center gap-2">
                                <Activity className="w-4 h-4 text-emerald-400" />
                                Weekly Activity Heatmap Matrix
                            </h3>
                            <p className="text-xs text-slate-400">Peak study & checkout windows by day and hour (IST)</p>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 self-start sm:self-auto">
                            Peak: 6–9 PM
                        </span>
                    </div>
                    <ReactApexChart options={heatmapOptions} series={WEEKLY_ACTIVITY_HEATMAP} type="heatmap" height={290} />
                </div>

                <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm flex flex-col justify-between">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div>
                            <h3 className="text-white text-base font-semibold">Student Cohort Retention Matrix</h3>
                            <p className="text-xs text-slate-400">Weekly active retention % after initial signup</p>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-400 border border-white/[0.06] self-start sm:self-auto">
                            6-Week Cohorts
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-xs border-separate border-spacing-1.5 min-w-[440px]">
                            <thead>
                                <tr className="text-slate-400 font-medium">
                                    <th className="text-left py-1 px-2">Cohort</th>
                                    <th className="text-right py-1 px-2">Users</th>
                                    {['W0', 'W1', 'W2', 'W3', 'W4', 'W5'].map((wk) => (
                                        <th key={wk} className="text-center py-1 px-2">
                                            {wk}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {COHORT_RETENTION_MATRIX.map((row) => (
                                    <tr key={row.cohort}>
                                        <td className="py-2 px-2 font-medium text-white whitespace-nowrap">{row.cohort}</td>
                                        <td className="py-2 px-2 text-right text-slate-400 tabular-nums">
                                            {row.size.toLocaleString('en-IN')}
                                        </td>
                                        {row.weeks.map((val, i) => (
                                            <td key={`${row.cohort}-w${i}`} className="p-0">
                                                <div
                                                    title={
                                                        val !== null
                                                            ? `${row.cohort} Week ${i}: ${val}% (${Math.round((row.size * val) / 100).toLocaleString('en-IN')} learners)`
                                                            : 'Week not yet elapsed'
                                                    }
                                                    className={`py-2 px-2 rounded-lg border text-center font-semibold tabular-nums transition-transform hover:scale-105 ${getRetentionCellClass(
                                                        val
                                                    )}`}
                                                >
                                                    {val !== null ? `${val}%` : '—'}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-white/[0.06] text-[11px] text-slate-400">
                        <span>Avg W1 retention improved +8 pts over 5 weeks</span>
                        <div className="flex items-center gap-1.5">
                            <span>Low</span>
                            <span className="w-3 h-3 rounded bg-indigo-500/20 border border-indigo-400/30" />
                            <span className="w-3 h-3 rounded bg-blue-500/25 border border-blue-400/30" />
                            <span className="w-3 h-3 rounded bg-cyan-500/25 border border-cyan-400/30" />
                            <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-400/30" />
                            <span>High</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Row 5: Track Performance Metrics Matrix + Channel Funnel Matrix */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div>
                            <h3 className="text-white text-base font-semibold">Track Performance & Conversion Matrix</h3>
                            <p className="text-xs text-slate-400">Click column headers to sort by enrollment, completion, or revenue</p>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-400 border border-white/[0.06] self-start sm:self-auto">
                            Sortable Matrix
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] text-left text-xs">
                            <thead className="bg-white/[0.04] text-slate-300 uppercase tracking-wider">
                                <tr>
                                    <th className="py-2.5 px-3 rounded-l-lg font-semibold">Track</th>
                                    {(
                                        [
                                            ['enrolled', 'Enrolled'],
                                            ['activeRate', 'Active'],
                                            ['completionRate', 'Completion'],
                                            ['avgScore', 'Score'],
                                            ['conversionRate', 'Conv.'],
                                            ['revenue', 'Revenue'],
                                            ['growth', 'MoM'],
                                        ] as [SortKey, string][]
                                    ).map(([key, label], idx, arr) => (
                                        <th
                                            key={key}
                                            className={`py-2.5 px-2.5 font-semibold ${
                                                idx === arr.length - 1 ? 'rounded-r-lg text-right' : 'text-right'
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => handleSort(key)}
                                                className={`inline-flex items-center gap-1 hover:text-white transition-colors ${
                                                    sortKey === key ? 'text-brand-secondary' : ''
                                                }`}
                                            >
                                                {label}
                                                <ArrowUpDown className="w-3 h-3" />
                                            </button>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.06]">
                                {sortedTracks.map((row: TrackMatrixRow) => (
                                    <tr key={row.id} className="hover:bg-white/[0.03] transition-colors">
                                        <td className="py-3 px-3">
                                            <div className="font-medium text-white">{row.track}</div>
                                            <span className="text-[10px] text-slate-400">{row.tag}</span>
                                        </td>
                                        <td className="py-3 px-2.5 text-right text-slate-300 tabular-nums">
                                            {row.enrolled.toLocaleString('en-IN')}
                                        </td>
                                        <td className="py-3 px-2.5 text-right text-slate-300 tabular-nums">
                                            {row.activeRate.toFixed(1)}%
                                        </td>
                                        <td className="py-3 px-2.5 text-right">
                                            <div className="inline-flex items-center gap-2 justify-end">
                                                <div className="w-14 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-brand-primary to-emerald-400"
                                                        style={{ width: `${row.completionRate}%` }}
                                                    />
                                                </div>
                                                <span className="text-slate-200 tabular-nums w-10 text-right">
                                                    {row.completionRate.toFixed(0)}%
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-2.5 text-right text-slate-300 tabular-nums">
                                            {row.avgScore.toFixed(1)}%
                                        </td>
                                        <td className="py-3 px-2.5 text-right text-cyan-300 font-medium tabular-nums">
                                            {row.conversionRate.toFixed(1)}%
                                        </td>
                                        <td className="py-3 px-2.5 text-right text-white font-semibold tabular-nums">
                                            {formatInr(row.revenue)}
                                        </td>
                                        <td className="py-3 px-2.5 text-right">
                                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 tabular-nums">
                                                +{row.growth.toFixed(1)}%
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="xl:col-span-5 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-white text-base font-semibold">Acquisition Funnel Matrix</h3>
                            <p className="text-xs text-slate-400">Visitor → Signup → Paid conversion & CAC by channel</p>
                        </div>
                        <Zap className="w-4 h-4 text-amber-400" />
                    </div>

                    <div className="space-y-3.5">
                        {CHANNEL_FUNNEL_MATRIX.map((ch) => {
                            const signupRate = Math.round((ch.signups / ch.visitors) * 100);
                            return (
                                <div
                                    key={ch.channel}
                                    className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-colors"
                                >
                                    <div className="flex items-center justify-between text-xs mb-2">
                                        <span className="font-medium text-white flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ch.color }} />
                                            {ch.channel}
                                        </span>
                                        <span className="text-emerald-300 font-semibold tabular-nums">
                                            {ch.conversionRate}% paid • CAC {ch.cac === 0 ? '₹0' : formatInr(ch.cac)}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 mb-2 tabular-nums">
                                        <div>
                                            Visits: <span className="text-slate-200">{ch.visitors.toLocaleString('en-IN')}</span>
                                        </div>
                                        <div>
                                            Signups: <span className="text-slate-200">{ch.signups.toLocaleString('en-IN')}</span> ({signupRate}%)
                                        </div>
                                        <div className="text-right">
                                            Paid: <span className="text-white font-medium">{ch.paid.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${Math.min(100, ch.conversionRate * 16)}%`,
                                                backgroundColor: ch.color,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Row 6: Most Sold Items + Live Operational Pulse */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-8 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-white text-base font-semibold">Most Sold Items</h3>
                            <p className="text-xs text-slate-400">
                                {isSample ? `Top performers (${dataset.label})` : 'Top paid courses & store products from Firestore'}
                            </p>
                        </div>
                        <span className="text-xs text-slate-400 tabular-nums">{topItemsList.length} items</span>
                    </div>

                    {topItemsList.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[560px] text-left text-sm text-slate-400">
                                <thead className="bg-white/[0.04] text-xs uppercase font-semibold text-slate-200">
                                    <tr>
                                        <th className="px-4 py-3 rounded-l-lg">Item</th>
                                        <th className="px-4 py-3">Category</th>
                                        <th className="px-4 py-3 text-right">Price</th>
                                        <th className="px-4 py-3 text-right">Sales</th>
                                        <th className="px-4 py-3 rounded-r-lg text-right">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.06]">
                                    {topItemsList.map((item) => (
                                        <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                                            <td className="px-4 py-3 font-medium text-white flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                    {item.thumbnail ? (
                                                        <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                                                    ) : item.type === 'Course' ? (
                                                        <BookOpen className="w-4 h-4 text-brand-secondary" />
                                                    ) : (
                                                        <ShoppingBag className="w-4 h-4 text-emerald-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="text-white leading-tight">{item.title}</div>
                                                    <div className="text-[11px] text-slate-400">{item.type}</div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="px-2.5 py-0.5 rounded-full text-xs bg-slate-800 text-slate-300 border border-white/10">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right text-slate-200 tabular-nums">
                                                {formatInr(item.price)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-brand-primary/15 text-brand-secondary border border-brand-primary/25 tabular-nums">
                                                    {item.salesCount} sold
                                                    {item.trend < 0 ? (
                                                        <TrendingDown className="w-3 h-3 text-rose-400" />
                                                    ) : (
                                                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right text-white font-semibold tabular-nums">
                                                {formatInr(item.revenue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-10 text-center text-sm text-slate-400">
                            No paid items found in Firestore yet. Switch to <strong>Sample Analytics</strong> above to preview populated data.
                        </div>
                    )}
                </div>

                <div className="xl:col-span-4 p-6 rounded-2xl bg-slate-900/70 border border-white/[0.08] backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-white text-base font-semibold">Recent Operational Pulse</h3>
                            <p className="text-xs text-slate-400">Sample event stream</p>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-400 border border-white/[0.06]">
                            Feed
                        </span>
                    </div>

                    <div className="space-y-3">
                        {RECENT_ACTIVITY_FEED.map((event) => {
                            const IconComp =
                                event.type === 'enrollment'
                                    ? CheckCircle2
                                    : event.type === 'order'
                                    ? ShoppingCart
                                    : event.type === 'coupon'
                                    ? Tag
                                    : UserPlus;
                            const iconTone =
                                event.type === 'enrollment'
                                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                                    : event.type === 'order'
                                    ? 'bg-brand-primary/15 text-brand-secondary border-brand-primary/25'
                                    : event.type === 'coupon'
                                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/20'
                                    : 'bg-purple-500/15 text-purple-400 border-purple-500/20';

                            return (
                                <div
                                    key={event.id}
                                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.025] border border-white/[0.05]"
                                >
                                    <div className={`p-2 rounded-lg border flex-shrink-0 ${iconTone}`}>
                                        <IconComp className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-white leading-snug">{event.title}</p>
                                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">{event.subtitle}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        {event.amount && (
                                            <div className="text-xs font-semibold text-white tabular-nums">{event.amount}</div>
                                        )}
                                        <div className="text-[10px] text-slate-500 mt-0.5">{event.timeAgo}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
