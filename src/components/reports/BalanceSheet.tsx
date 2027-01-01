import { useMemo, useState } from "react";
import {
    Eye,
    EyeOff,
    Printer,
    CheckCircle2,
    AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/context/CurrencyContext";
import type { BalanceSheetProps } from "@/lib/types";

const BalanceSheet = ({
    accounts = [],
    balances = {},
    getTotalAssets,
    getTotalLiabilities,
    getTotalEquity,
    incomeStatement,
}: BalanceSheetProps) => {
    const { formatAmount } = useCurrency();
    const [showDetails, setShowDetails] = useState<boolean>(true);

    const totalAssets = getTotalAssets();
    const totalLiabilities = getTotalLiabilities();
    const totalEquity = getTotalEquity();
    const totalEquityAndLiabilities = totalLiabilities + totalEquity;
    const variance = Math.abs(totalAssets - totalEquityAndLiabilities);
    const isBalanced = variance < 0.01;

    const assetAccounts = useMemo(
        () =>
            accounts.filter(
                (a) =>
                    a.type === "asset" && Math.abs(balances[a.id] || 0) > 0.001,
            ),
        [accounts, balances],
    );

    const liabilityAccounts = useMemo(
        () =>
            accounts.filter(
                (a) =>
                    a.type === "liability" &&
                    Math.abs(balances[a.id] || 0) > 0.001,
            ),
        [accounts, balances],
    );

    const equityAccounts = useMemo(
        () =>
            accounts.filter(
                (a) =>
                    a.type === "equity" &&
                    Math.abs(balances[a.id] || 0) > 0.001,
            ),
        [accounts, balances],
    );

    return (
        <>
            <div className="space-y-6 print-area">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            Balance Sheet
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Statement of financial position across Assets,
                            Liabilities, and Equity
                        </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 print-hidden">
                        <Button
                            type="button"
                            onClick={() => setShowDetails((prev) => !prev)}
                            variant="outline"
                            size="sm"
                            className="gap-1.5 text-xs"
                        >
                            {showDetails ? (
                                <EyeOff size={14} />
                            ) : (
                                <Eye size={14} />
                            )}
                            <span>{showDetails ? "Hide" : "Show"}</span>
                        </Button>
                        <Button
                            type="button"
                            onClick={() => window.print()}
                            size="sm"
                            className="gap-1.5 text-xs"
                        >
                            <Printer size={14} />
                            <span>Print</span>
                        </Button>
                    </div>
                </div>

                {/* Unified Position Summary Strip */}
                <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 grid grid-cols-2 xl:grid-cols-4 divide-y xl:divide-y-0 sm:divide-x divide-slate-200/90 dark:divide-slate-800">
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Total Assets
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatAmount(totalAssets)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Total Liabilities
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatAmount(totalLiabilities)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Total Equity
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatAmount(totalEquity)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Reconciliation
                        </p>
                        <p
                            className={`inline-flex items-center gap-1.5 text-sm font-medium mt-2 ${
                                isBalanced
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-rose-700 dark:text-rose-400"
                            }`}
                        >
                            {isBalanced ? (
                                <>
                                    <CheckCircle2 size={15} />
                                    <span>Balanced</span>
                                </>
                            ) : (
                                <>
                                    <AlertTriangle size={15} />
                                    <span className="font-mono tabular-nums">
                                        Diff {formatAmount(variance)}
                                    </span>
                                </>
                            )}
                        </p>
                    </div>
                </div>

                {showDetails ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                        {/* Assets Column */}
                        <section className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between overflow-hidden">
                            <div>
                                <div className="px-5 py-3 border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
                                    <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        Assets
                                    </h2>
                                </div>

                                {assetAccounts.length === 0 ? (
                                    <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                        No active asset balances.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                        {assetAccounts.map((acc) => (
                                            <div
                                                key={acc.id}
                                                className="px-5 py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-12">
                                                        {acc.code}
                                                    </span>
                                                    <span className="text-sm text-slate-800 dark:text-slate-200 truncate">
                                                        {acc.name}
                                                    </span>
                                                </div>
                                                <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                                                    {formatAmount(
                                                        balances[acc.id],
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="px-5 py-3.5 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Total Assets
                                </span>
                                <span className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                                    {formatAmount(totalAssets)}
                                </span>
                            </div>
                        </section>

                        {/* Liabilities & Equity Column */}
                        <section className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between overflow-hidden">
                            <div>
                                <div className="px-5 py-3 border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
                                    <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        Liabilities & Equity
                                    </h2>
                                </div>

                                <div className="px-5 pt-4 pb-2">
                                    <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                                        Liabilities
                                    </h3>
                                    {liabilityAccounts.length === 0 ? (
                                        <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                                            No active liability balances.
                                        </p>
                                    ) : (
                                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                            {liabilityAccounts.map((acc) => (
                                                <div
                                                    key={acc.id}
                                                    className="py-2 flex items-center justify-between gap-4"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-12">
                                                            {acc.code}
                                                        </span>
                                                        <span className="text-sm text-slate-800 dark:text-slate-200 truncate">
                                                            {acc.name}
                                                        </span>
                                                    </div>
                                                    <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                                                        {formatAmount(
                                                            balances[acc.id],
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="mt-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-start gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
                                        <span>Total Liabilities</span>
                                        <span className="font-mono tabular-nums">
                                            {formatAmount(totalLiabilities)}
                                        </span>
                                    </div>
                                </div>

                                <div className="px-5 pt-4 pb-4">
                                    <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                                        Equity
                                    </h3>
                                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                        {equityAccounts.map((acc) => (
                                            <div
                                                key={acc.id}
                                                className="py-2 flex items-center justify-between gap-4"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-12">
                                                        {acc.code}
                                                    </span>
                                                    <span className="text-sm text-slate-800 dark:text-slate-200 truncate">
                                                        {acc.name}
                                                    </span>
                                                </div>
                                                <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                                                    {formatAmount(
                                                        balances[acc.id],
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                        <div className="py-2 flex items-center justify-between gap-2 sm:gap-4">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <span className="font-mono text-xs text-slate-400 shrink-0 w-12">
                                                    —
                                                </span>
                                                <span className="truncate text-sm text-slate-800 dark:text-slate-200">
                                                    Retained Net Income
                                                </span>
                                            </div>
                                            <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                                                {formatAmount(
                                                    incomeStatement?.netIncome ||
                                                        0,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 py-3.5 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Total Liabilities & Equity
                                </span>
                                <span className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                                    {formatAmount(totalEquityAndLiabilities)}
                                </span>
                            </div>
                        </section>
                    </div>
                ) : (
                    <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 py-12 px-6 text-center">
                        <EyeOff
                            size={22}
                            className="mx-auto mb-2 text-slate-400"
                        />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Balance sheet details are hidden
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Click Show above to display account balances.
                        </p>
                    </div>
                )}

                <div className="hidden print-only text-xs text-slate-500 font-mono text-right mt-6">
                    Printed on: {new Date().toLocaleDateString()}
                </div>
            </div>
        </>
    );
};

export default BalanceSheet;
