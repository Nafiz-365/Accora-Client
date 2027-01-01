import { useState } from "react";
import {
    CheckCircle2,
    AlertTriangle,
    Plus,
    ArrowRight,
    Eye,
    EyeOff,
} from "lucide-react";
import { StatCard } from "./StatCard";
import { NetIncomeTrendChart } from "./NetIncomeTrendChart";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { DashboardProps } from "@/lib/types";

const Dashboard = ({
    getTotalAssets,
    getTotalLiabilities,
    getTotalEquity,
    incomeStatement,
    journalEntries,
    adjustingEntries,
    accounts,
    onNavigate,
    onNewJournalEntry,
}: DashboardProps) => {
    const { formatAmount, formatNumber } = useCurrency();
    const [showDetailedChart, setShowDetailedChart] = useState<boolean>(true);
    const [highlightProfitability, setHighlightProfitability] =
        useState<boolean>(false);

    const totalAssets = getTotalAssets();
    const totalLiabilities = getTotalLiabilities();
    const totalEquity = getTotalEquity();
    const netIncome = incomeStatement.netIncome;
    const postedEntries = [...journalEntries, ...adjustingEntries];
    const liabilitiesPlusEquity = totalLiabilities + totalEquity;
    const variance = Math.abs(totalAssets - liabilitiesPlusEquity);
    const isBalanced = variance < 0.01;
    const profitMargin =
        incomeStatement.revenue > 0
            ? (netIncome / incomeStatement.revenue) * 100
            : 0;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                        Financial Overview
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                        {formatNumber(accounts.length)} accounts ·{" "}
                        {formatNumber(postedEntries.length)} posted entries
                    </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    {onNavigate && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onNavigate("trial")}
                        >
                            Trial Balance
                        </Button>
                    )}
                    {onNewJournalEntry && (
                        <Button
                            type="button"
                            onClick={onNewJournalEntry}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors whitespace-nowrap"
                        >
                            <Plus size={15} />
                            <span>New Entry</span>
                        </Button>
                    )}
                </div>
            </div>

            {/* Unified 4-Column Ledger Metric Strip + Compact Equation Check */}
            <Card className="overflow-hidden p-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/90 dark:divide-slate-800">
                    <StatCard
                        title="Total Assets"
                        value={totalAssets}
                        subtitle="Current & fixed resources"
                    />
                    <StatCard
                        title="Total Liabilities"
                        value={totalLiabilities}
                        subtitle="Payables & obligations"
                    />
                    <StatCard
                        title="Total Equity"
                        value={totalEquity}
                        subtitle="Capital & retained earnings"
                    />
                    <StatCard
                        title="Net Income"
                        value={netIncome}
                        isIncome={true}
                        subtitle={
                            incomeStatement.revenue > 0
                                ? `${profitMargin.toFixed(1)}% net margin`
                                : "No revenue recorded"
                        }
                    />
                </div>

                <div className="px-5 py-3 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500 dark:text-slate-400">
                        <span>Accounting equation:</span>
                        <span className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                            {formatAmount(totalAssets)}
                        </span>
                        <span>=</span>
                        <span className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                            {formatAmount(liabilitiesPlusEquity)}
                        </span>
                    </div>

                    <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                            isBalanced
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-rose-700 dark:text-rose-400"
                        }`}
                    >
                        {isBalanced ? (
                            <>
                                <CheckCircle2 size={14} />
                                <span>Balanced</span>
                            </>
                        ) : (
                            <>
                                <AlertTriangle size={14} />
                                <span className="font-mono tabular-nums">
                                    Variance {formatAmount(variance)}
                                </span>
                            </>
                        )}
                    </span>
                </div>
            </Card>

            {/* Financial Performance Analytics */}
            <Card className="space-y-5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                            Performance Trend
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Cumulative revenue, expenses, and net income across
                            posted entries
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="inline-flex p-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
                            <Button
                                type="button"
                                variant={
                                    !highlightProfitability
                                        ? "secondary"
                                        : "ghost"
                                }
                                size="sm"
                                onClick={() => setHighlightProfitability(false)}
                                className="h-7 rounded px-3 text-xs"
                            >
                                All Metrics
                            </Button>
                            <Button
                                type="button"
                                variant={
                                    highlightProfitability
                                        ? "secondary"
                                        : "ghost"
                                }
                                size="sm"
                                onClick={() => setHighlightProfitability(true)}
                                className="h-7 rounded px-3 text-xs"
                            >
                                Net Income
                            </Button>
                        </div>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() =>
                                setShowDetailedChart((prev) => !prev)
                            }
                            title={
                                showDetailedChart ? "Hide chart" : "Show chart"
                            }
                            aria-label={
                                showDetailedChart ? "Hide chart" : "Show chart"
                            }
                        >
                            {showDetailedChart ? (
                                <EyeOff size={15} />
                            ) : (
                                <Eye size={15} />
                            )}
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-3 border-y border-slate-200/80 dark:border-slate-800">
                    <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Total Revenue
                        </span>
                        <p className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5 sm:text-base">
                            {formatAmount(incomeStatement.revenue)}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Total Expenses
                        </span>
                        <p className="font-mono text-sm font-semibold text-rose-700 dark:text-rose-400 tabular-nums mt-0.5 sm:text-base">
                            {formatAmount(incomeStatement.expenses)}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Net Profit / Loss
                        </span>
                        <p
                            className={`font-mono text-sm font-semibold tabular-nums mt-0.5 sm:text-base ${
                                netIncome >= 0
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-rose-700 dark:text-rose-400"
                            }`}
                        >
                            {formatAmount(netIncome)}
                        </p>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Posted Entries
                        </span>
                        <p className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                            {formatNumber(postedEntries.length)}
                        </p>
                    </div>
                </div>

                {showDetailedChart && (
                    <NetIncomeTrendChart
                        entries={postedEntries}
                        accounts={accounts}
                        highlightProfitability={highlightProfitability}
                        onCreateEntry={onNewJournalEntry}
                    />
                )}
            </Card>

            {/* Recent Journal Entries Table */}
            <Card className="overflow-hidden p-0">
                <div className="px-5 py-3.5 border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-4">
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        Recent Journal Entries
                    </h2>
                    {onNavigate && (
                        <Button
                            type="button"
                            variant="link"
                            size="sm"
                            onClick={() => onNavigate("journal")}
                            className="whitespace-nowrap"
                        >
                            <span>View all</span>
                            <ArrowRight />
                        </Button>
                    )}
                </div>

                {journalEntries.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            No journal entries recorded yet.
                        </p>
                        {onNewJournalEntry && (
                            <Button
                                type="button"
                                variant="default"
                                onClick={onNewJournalEntry}
                                className="mt-3"
                            >
                                Record First Entry
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50 text-xs text-muted-foreground">
                                    <TableHead className="w-32 px-5 py-2.5">
                                        Date
                                    </TableHead>
                                    <TableHead className="px-5 py-2.5">
                                        Description
                                    </TableHead>
                                    <TableHead className="w-20 px-5 py-2.5 text-right">
                                        Lines
                                    </TableHead>
                                    <TableHead className="w-40 px-5 py-2.5 text-right">
                                        Amount
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {journalEntries.slice(0, 5).map((entry) => {
                                    const entryTotal = entry.lines.reduce(
                                        (sum, line) =>
                                            sum +
                                            (parseFloat(String(line.debit)) ||
                                                0),
                                        0,
                                    );
                                    return (
                                        <TableRow key={entry.id}>
                                            <TableCell className="px-5 py-2.5 font-mono text-xs text-muted-foreground tabular-nums">
                                                {entry.date}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 font-medium">
                                                {entry.description}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
                                                {entry.lines.length}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 text-right font-mono font-medium tabular-nums">
                                                {formatAmount(entryTotal)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Dashboard;
