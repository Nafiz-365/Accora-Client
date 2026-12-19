import { useMemo, useState, useRef, type MouseEvent } from "react";
import { BarChart3, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/context/CurrencyContext";
import type { Account, JournalEntry } from "@/lib/types";

export interface NetIncomeTrendChartProps {
    entries: JournalEntry[];
    accounts: Account[];
    highlightProfitability?: boolean;
    onCreateEntry?: () => void;
}

/** A single plotted point of the cumulative trend (start marker or an entry). */
interface TrendDataPoint {
    period: string;
    netIncome: number;
    revenue: number;
    expenses: number;
    profitMargin: number;
    dateLabel?: string;
    entryDescription?: string;
    entryId?: number;
}

interface TooltipState {
    x: number;
    y: number;
    visible: boolean;
    data: TooltipData | null;
}

/** Tooltip payload: the plotted point plus the hovered bar index. */
interface TooltipData extends TrendDataPoint {
    index?: number;
}

export const NetIncomeTrendChart = ({
    entries,
    accounts,
    highlightProfitability = false,
    onCreateEntry,
}: NetIncomeTrendChartProps) => {
    const { formatAmount, formatNumber } = useCurrency();
    const [hoveredBar, setHoveredBar] = useState<number | null>(null);
    const [showGrid, setShowGrid] = useState<boolean>(true);
    const [showValues, setShowValues] = useState<boolean>(true);
    const chartRef = useRef<HTMLDivElement | null>(null);
    const [tooltipPosition, setTooltipPosition] = useState<TooltipState>({
        x: 0,
        y: 0,
        visible: false,
        data: null,
    });

    const historicalData = useMemo<TrendDataPoint[]>(() => {
        const dataPoints: TrendDataPoint[] = [
            {
                period: "Start",
                netIncome: 0,
                revenue: 0,
                expenses: 0,
                profitMargin: 0,
            },
        ];
        const balancesAtPoint: Record<number, number> = {};
        accounts.forEach((acc) => {
            balancesAtPoint[acc.id] = 0;
        });

        const accountById = new Map(
            accounts.map((account) => [account.id, account]),
        );
        const chronologicalEntries = [...entries].sort(
            (a, b) =>
                a.date.localeCompare(b.date) ||
                (a.createdAt || "").localeCompare(b.createdAt || "") ||
                a.id - b.id,
        );

        chronologicalEntries.forEach((entry, index) => {
            entry.lines.forEach((line) => {
                const account = accountById.get(
                    parseInt(String(line.accountId), 10),
                );
                if (!account) return;

                const debit = parseFloat(String(line.debit)) || 0;
                const credit = parseFloat(String(line.credit)) || 0;
                const change =
                    account.type === "asset" || account.type === "expense"
                        ? debit - credit
                        : credit - debit;

                balancesAtPoint[account.id] += change;
            });

            let totalRevenue = 0;
            let totalExpenses = 0;
            accounts.forEach((account) => {
                if (account.type === "revenue") {
                    totalRevenue += balancesAtPoint[account.id] || 0;
                } else if (account.type === "expense") {
                    totalExpenses += balancesAtPoint[account.id] || 0;
                }
            });
            const runningNetIncome = totalRevenue - totalExpenses;

            dataPoints.push({
                period: `E${formatNumber(index + 1)}`,
                dateLabel: entry.date,
                netIncome: runningNetIncome,
                revenue: totalRevenue,
                expenses: totalExpenses,
                profitMargin:
                    totalRevenue > 0
                        ? (runningNetIncome / totalRevenue) * 100
                        : 0,
                entryDescription:
                    entry.description || `Entry ${formatNumber(index + 1)}`,
                entryId: entry.id,
            });
        });

        return dataPoints;
    }, [entries, accounts, formatNumber]);

    const handleMouseMove = (
        e: MouseEvent<SVGRectElement>,
        data: TrendDataPoint,
        index: number,
    ): void => {
        if (!chartRef.current) return;
        const rect = chartRef.current.getBoundingClientRect();
        const rawX = e.clientX - rect.left;
        const rawY = e.clientY - rect.top;
        const clampedX = Math.min(
            Math.max(rawX + 12, 12),
            Math.max(rect.width - 220, 12),
        );
        const clampedY = Math.max(rawY - 90, 8);
        setTooltipPosition({
            x: clampedX,
            y: clampedY,
            visible: true,
            data: { ...data, index },
        });
    };

    const handleMouseLeave = (): void => {
        setTooltipPosition((prev) => ({ ...prev, visible: false }));
        setHoveredBar(null);
    };

    if (historicalData.length <= 1) {
        return (
            <div className="py-12 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                <BarChart3
                    size={28}
                    className="mx-auto mb-3 text-slate-400 dark:text-slate-500"
                />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    No posted entries to chart yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Post a journal entry with revenue or expense accounts to
                    track profitability over time.
                </p>
                {onCreateEntry && (
                    <Button
                        type="button"
                        onClick={onCreateEntry}
                        className="mt-4 px-3.5 py-2 rounded-md text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors"
                    >
                        Log First Entry
                    </Button>
                )}
            </div>
        );
    }

    const chartWidth = 760;
    const chartHeight = 300;
    const padding = { top: 24, right: 24, bottom: 44, left: 72 };
    const plotWidth = chartWidth - padding.left - padding.right;
    const plotHeight = chartHeight - padding.top - padding.bottom;

    const allValues = historicalData.flatMap((d) => [
        d.netIncome,
        highlightProfitability ? 0 : d.revenue,
        highlightProfitability ? 0 : d.expenses,
    ]);
    const rawMax = Math.max(...allValues, 100);
    const rawMin = Math.min(...allValues, 0);
    const maxValue = rawMax === rawMin ? rawMax + 100 : rawMax * 1.1;
    const minValue = rawMin < 0 ? rawMin * 1.1 : 0;
    const range = Math.max(maxValue - minValue, 1);

    const zeroY = padding.top + plotHeight * (maxValue / range);
    const barSpacing = plotWidth / historicalData.length;
    const barWidth = Math.max(12, Math.min(36, barSpacing * 0.56));

    return (
        <div className="space-y-3">
            {/* Sub-toolbar: Grid/Value toggles + Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        onClick={() => setShowGrid((prev) => !prev)}
                        variant={showGrid ? "secondary" : "outline"}
                        size="sm"
                        aria-pressed={showGrid}
                    >
                        Gridlines
                    </Button>
                    <Button
                        type="button"
                        onClick={() => setShowValues((prev) => !prev)}
                        variant={showValues ? "secondary" : "outline"}
                        size="sm"
                        aria-pressed={showValues}
                    >
                        Value Labels
                    </Button>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 dark:bg-emerald-500" />
                        Net Income
                    </span>
                    {!highlightProfitability && (
                        <>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-sm bg-teal-500/40" />
                                Revenue
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/40" />
                                Expenses
                            </span>
                        </>
                    )}
                    <span className="text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                        {historicalData.length - 1} entries
                    </span>
                </div>
            </div>

            {/* Chart Viewport */}
            <div className="overflow-x-auto">
                <div
                    ref={chartRef}
                    className="relative w-full min-w-160 h-72 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400"
                    onMouseLeave={handleMouseLeave}
                >
                    <svg
                        width="100%"
                        height="100%"
                        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                        className="w-full h-full"
                    >
                        {/* Horizontal Gridlines */}
                        {showGrid &&
                            [0, 1, 2, 3, 4].map((i) => {
                                const y = padding.top + (plotHeight / 4) * i;
                                const val = maxValue - (range / 4) * i;
                                return (
                                    <g key={i}>
                                        <line
                                            x1={padding.left}
                                            y1={y}
                                            x2={chartWidth - padding.right}
                                            y2={y}
                                            stroke="currentColor"
                                            strokeOpacity={0.14}
                                            strokeDasharray="3,3"
                                        />
                                        <text
                                            x={padding.left - 10}
                                            y={y + 4}
                                            fill="currentColor"
                                            fontSize="10"
                                            fontFamily="IBM Plex Mono, monospace"
                                            textAnchor="end"
                                        >
                                            {formatAmount(val)}
                                        </text>
                                    </g>
                                );
                            })}

                        {/* Zero Baseline */}
                        <line
                            x1={padding.left}
                            y1={zeroY}
                            x2={chartWidth - padding.right}
                            y2={zeroY}
                            stroke="currentColor"
                            strokeOpacity={0.35}
                            strokeWidth="1.5"
                        />

                        {/* Bars */}
                        {historicalData.map((data, index) => {
                            const x =
                                padding.left +
                                index * barSpacing +
                                (barSpacing - barWidth) / 2;

                            const netIncomeHeight =
                                (Math.abs(data.netIncome) / range) * plotHeight;
                            const netIncomeY =
                                data.netIncome >= 0
                                    ? zeroY - netIncomeHeight
                                    : zeroY;

                            const revenueHeight =
                                (Math.abs(data.revenue) / range) * plotHeight;
                            const revenueY =
                                data.revenue >= 0
                                    ? zeroY - revenueHeight
                                    : zeroY;

                            const expensesHeight =
                                (Math.abs(data.expenses) / range) * plotHeight;
                            const expensesY =
                                data.expenses >= 0
                                    ? zeroY - expensesHeight
                                    : zeroY;

                            const isHovered = hoveredBar === index;

                            return (
                                <g key={index}>
                                    {!highlightProfitability &&
                                        data.revenue !== 0 && (
                                            <rect
                                                x={x - barWidth * 0.25}
                                                y={revenueY}
                                                width={barWidth * 0.45}
                                                height={revenueHeight}
                                                rx="2"
                                                fill="#0d9488"
                                                fillOpacity={
                                                    isHovered ? 0.55 : 0.35
                                                }
                                                className="cursor-pointer"
                                                onMouseMove={(e) =>
                                                    handleMouseMove(
                                                        e,
                                                        data,
                                                        index,
                                                    )
                                                }
                                                onMouseEnter={() =>
                                                    setHoveredBar(index)
                                                }
                                            />
                                        )}

                                    {!highlightProfitability &&
                                        data.expenses !== 0 && (
                                            <rect
                                                x={x + barWidth * 0.8}
                                                y={expensesY}
                                                width={barWidth * 0.45}
                                                height={expensesHeight}
                                                rx="2"
                                                fill="#e11d48"
                                                fillOpacity={
                                                    isHovered ? 0.55 : 0.35
                                                }
                                                className="cursor-pointer"
                                                onMouseMove={(e) =>
                                                    handleMouseMove(
                                                        e,
                                                        data,
                                                        index,
                                                    )
                                                }
                                                onMouseEnter={() =>
                                                    setHoveredBar(index)
                                                }
                                            />
                                        )}

                                    <rect
                                        x={x}
                                        y={netIncomeY}
                                        width={barWidth}
                                        height={Math.max(netIncomeHeight, 2)}
                                        rx="3"
                                        fill={
                                            data.netIncome >= 0
                                                ? "#16a34a"
                                                : "#dc2626"
                                        }
                                        fillOpacity={isHovered ? 1 : 0.85}
                                        className="cursor-pointer transition-opacity duration-150"
                                        onMouseMove={(e) =>
                                            handleMouseMove(e, data, index)
                                        }
                                        onMouseEnter={() =>
                                            setHoveredBar(index)
                                        }
                                    />

                                    {(showValues || isHovered) &&
                                        data.netIncome !== 0 && (
                                            <text
                                                x={x + barWidth / 2}
                                                y={
                                                    data.netIncome >= 0
                                                        ? netIncomeY - 6
                                                        : netIncomeY +
                                                          netIncomeHeight +
                                                          12
                                                }
                                                fill={
                                                    data.netIncome >= 0
                                                        ? "#16a34a"
                                                        : "#dc2626"
                                                }
                                                fontSize="10"
                                                fontFamily="IBM Plex Mono, monospace"
                                                fontWeight="600"
                                                textAnchor="middle"
                                            >
                                                {formatAmount(data.netIncome)}
                                            </text>
                                        )}

                                    <text
                                        x={x + barWidth / 2}
                                        y={chartHeight - 16}
                                        fill="currentColor"
                                        fontSize="10"
                                        fontFamily="IBM Plex Mono, monospace"
                                        textAnchor="middle"
                                    >
                                        {data.period}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Trend Polyline */}
                        {historicalData.length > 1 && (
                            <polyline
                                points={historicalData
                                    .map((data, index) => {
                                        const x =
                                            padding.left +
                                            index * barSpacing +
                                            barSpacing / 2;
                                        const y =
                                            zeroY -
                                            (data.netIncome / range) *
                                                plotHeight;
                                        return `${x},${y}`;
                                    })
                                    .join(" ")}
                                fill="none"
                                stroke="#0f766e"
                                strokeWidth="1.75"
                                strokeDasharray="4,3"
                                strokeOpacity={0.75}
                                pointerEvents="none"
                            />
                        )}
                    </svg>

                    {tooltipPosition.visible && tooltipPosition.data && (
                        <div
                            className="absolute bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-xs shadow-lg pointer-events-none z-30 min-w-50"
                            style={{
                                left: `${tooltipPosition.x}px`,
                                top: `${tooltipPosition.y}px`,
                            }}
                        >
                            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    {tooltipPosition.data.period}
                                    {tooltipPosition.data.dateLabel
                                        ? ` · ${tooltipPosition.data.dateLabel}`
                                        : ""}
                                </span>
                                {tooltipPosition.data.netIncome >= 0 ? (
                                    <TrendingUp
                                        size={13}
                                        className="text-emerald-600 dark:text-emerald-400"
                                    />
                                ) : (
                                    <TrendingDown
                                        size={13}
                                        className="text-rose-600 dark:text-rose-400"
                                    />
                                )}
                            </div>
                            <div className="space-y-1 font-mono tabular-nums">
                                <div className="flex justify-between gap-4">
                                    <span className="font-sans text-slate-500 dark:text-slate-400">
                                        Net Income
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            tooltipPosition.data.netIncome >= 0
                                                ? "text-emerald-700 dark:text-emerald-400"
                                                : "text-rose-700 dark:text-rose-400"
                                        }`}
                                    >
                                        {formatAmount(
                                            tooltipPosition.data.netIncome,
                                        )}
                                    </span>
                                </div>
                                {!highlightProfitability && (
                                    <>
                                        <div className="flex justify-between gap-4">
                                            <span className="font-sans text-slate-500 dark:text-slate-400">
                                                Revenue
                                            </span>
                                            <span className="text-slate-800 dark:text-slate-200">
                                                {formatAmount(
                                                    tooltipPosition.data
                                                        .revenue,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="font-sans text-slate-500 dark:text-slate-400">
                                                Expenses
                                            </span>
                                            <span className="text-slate-800 dark:text-slate-200">
                                                {formatAmount(
                                                    tooltipPosition.data
                                                        .expenses,
                                                )}
                                            </span>
                                        </div>
                                    </>
                                )}
                                <div className="flex justify-between gap-4 pt-1 border-t border-slate-100 dark:border-slate-800">
                                    <span className="font-sans text-slate-500 dark:text-slate-400">
                                        Margin
                                    </span>
                                    <span className="text-slate-700 dark:text-slate-300">
                                        {tooltipPosition.data.profitMargin.toFixed(
                                            1,
                                        )}
                                        %
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
