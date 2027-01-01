import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrency } from "@/context/CurrencyContext";
import type { IncomeStatementData, IncomeStatementProps } from "@/lib/types";

/**
 * Source treats `incomeStatement` as possibly undefined
 * (`incomeStatement || {}`), so it is optional here even though the shared
 * contract marks it required.
 */
type IncomeStatementComponentProps = Omit<
    IncomeStatementProps,
    "incomeStatement"
> & {
    incomeStatement?: IncomeStatementData;
};

const IncomeStatement = ({
    accounts = [],
    balances = {},
    incomeStatement,
}: IncomeStatementComponentProps) => {
    const { formatAmount, formatNumber } = useCurrency();
    const {
        revenue = 0,
        expenses = 0,
        netIncome = 0,
    } = incomeStatement || ({} as Partial<IncomeStatementData>);

    const revenueAccounts = accounts.filter(
        (acc) =>
            acc.type === "revenue" && Math.abs(balances[acc.id] || 0) > 0.001,
    );
    const expenseAccounts = accounts.filter(
        (acc) =>
            acc.type === "expense" && Math.abs(balances[acc.id] || 0) > 0.001,
    );

    const profitMargin = revenue > 0 ? (netIncome / revenue) * 100 : 0;
    const expenseRatio = revenue > 0 ? (expenses / revenue) * 100 : 0;
    const isProfitable = netIncome >= 0;

    return (
        <>
            <div className="max-w-4xl mx-auto space-y-6 print-area">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            Income Statement
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Statement of operations across posted revenue and
                            expense accounts
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <span
                            className={`text-xs font-medium ${
                                isProfitable
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-rose-700 dark:text-rose-400"
                            }`}
                        >
                            {isProfitable ? "Net Profit" : "Net Loss"}
                        </span>

                        <Button
                            type="button"
                            onClick={() => window.print()}
                            size="sm"
                            className="print-hidden gap-1.5 text-xs"
                        >
                            <Printer size={14} />
                            <span>Print</span>
                        </Button>
                    </div>
                </div>

                {/* Revenue Section */}
                <section className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
                        <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Revenue
                        </h2>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatNumber(revenueAccounts.length)} account
                            {revenueAccounts.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    {revenueAccounts.length === 0 ? (
                        <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            No revenue accounts with posted activity yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                            {revenueAccounts.map((acc) => (
                                <div
                                    key={acc.id}
                                    className="px-5 py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-12">
                                            {acc.code}
                                        </span>
                                        <span className="text-sm text-slate-900 dark:text-slate-100 truncate">
                                            {acc.name}
                                        </span>
                                    </div>
                                    <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                                        {formatAmount(balances[acc.id])}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="px-5 py-3 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Total Revenue
                        </span>
                        <span className="font-mono text-base font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                            {formatAmount(revenue)}
                        </span>
                    </div>
                </section>

                {/* Expenses Section */}
                <section className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
                        <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Expenses
                        </h2>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatNumber(expenseAccounts.length)} account
                            {expenseAccounts.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    {expenseAccounts.length === 0 ? (
                        <div className="px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            No expense accounts with posted activity yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                            {expenseAccounts.map((acc) => (
                                <div
                                    key={acc.id}
                                    className="px-5 py-2.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 w-12">
                                            {acc.code}
                                        </span>
                                        <span className="text-sm text-slate-900 dark:text-slate-100 truncate">
                                            {acc.name}
                                        </span>
                                    </div>
                                    <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                                        ({formatAmount(balances[acc.id])})
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="px-5 py-3 border-t border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Total Expenses
                        </span>
                        <span className="font-mono text-base font-semibold text-rose-700 dark:text-rose-400 tabular-nums">
                            ({formatAmount(expenses)})
                        </span>
                    </div>
                </section>

                {/* Net Income Statement Line */}
                <section className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                            {isProfitable ? "Net Income" : "Net Loss"}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <span>
                                Net Margin:{" "}
                                <span className="font-mono font-medium text-slate-900 dark:text-slate-200 tabular-nums">
                                    {formatNumber(profitMargin)}%
                                </span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                                Expense Ratio:{" "}
                                <span className="font-mono font-medium text-slate-900 dark:text-slate-200 tabular-nums">
                                    {formatNumber(expenseRatio)}%
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="sm:text-right">
                        <p
                            className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums ${
                                isProfitable
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-rose-700 dark:text-rose-400"
                            }`}
                        >
                            {formatAmount(netIncome)}
                        </p>
                    </div>
                </section>

                <div className="hidden print-only text-xs text-slate-500 font-mono text-right mt-6">
                    Printed on: {new Date().toLocaleDateString()}
                </div>
            </div>
        </>
    );
};

export default IncomeStatement;
