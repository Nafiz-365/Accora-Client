import { useMemo, useState, type JSX } from "react";
import {
    Search,
    Printer,
    Eye,
    EyeOff,
    ArrowUpDown,
    CheckCircle2,
    AlertTriangle,
    FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useCurrency } from "@/context/CurrencyContext";
import { TYPE_TEXT_STYLES } from "@/lib/accounting";
import type {
    AccountType,
    TrialBalanceData,
    TrialBalanceProps,
} from "@/lib/types";

type AccountTypeFilter = "all" | AccountType;
type SortField = "code" | "name" | "debit" | "credit" | "balance";
type SortOrder = "asc" | "desc";

const TrialBalance = ({ trialBalanceData }: TrialBalanceProps): JSX.Element => {
    const { formatAmount, formatNumber } = useCurrency();
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [filterType, setFilterType] = useState<AccountTypeFilter>("all");
    const [sortBy, setSortBy] = useState<SortField>("code");
    const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
    const [showDetails, setShowDetails] = useState<boolean>(true);

    const {
        data = [],
        totalDebits = 0,
        totalCredits = 0,
    }: Partial<TrialBalanceData> = trialBalanceData || {};

    const variance = Math.abs(totalDebits - totalCredits);
    const isBalanced = variance < 0.01;

    const processedData = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        const filtered = data.filter((item) => {
            const matchesSearch =
                !term ||
                item.account?.name?.toLowerCase().includes(term) ||
                String(item.account?.code || "")
                    .toLowerCase()
                    .includes(term);
            const matchesType =
                filterType === "all" || item.account?.type === filterType;
            return matchesSearch && matchesType;
        });

        filtered.sort((a, b) => {
            let aValue: string | number;
            let bValue: string | number;
            switch (sortBy) {
                case "name":
                    aValue = a.account?.name || "";
                    bValue = b.account?.name || "";
                    break;
                case "code":
                    aValue = String(a.account?.code || "");
                    bValue = String(b.account?.code || "");
                    break;
                case "debit":
                    aValue = a.debit || 0;
                    bValue = b.debit || 0;
                    break;
                case "credit":
                    aValue = a.credit || 0;
                    bValue = b.credit || 0;
                    break;
                case "balance":
                    aValue = (a.debit || 0) - (a.credit || 0);
                    bValue = (b.debit || 0) - (b.credit || 0);
                    break;
                default:
                    aValue = a.account?.name || "";
                    bValue = b.account?.name || "";
            }
            if (typeof aValue === "string") {
                return sortOrder === "asc"
                    ? aValue.localeCompare(bValue as string)
                    : (bValue as string).localeCompare(aValue);
            }
            return sortOrder === "asc"
                ? aValue - (bValue as number)
                : (bValue as number) - aValue;
        });

        return filtered;
    }, [data, searchTerm, filterType, sortBy, sortOrder]);

    const activeAccountsCount = data.length;

    const handleSort = (field: SortField): void => {
        if (sortBy === field) {
            setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortBy(field);
            setSortOrder("asc");
        }
    };

    return (
        <>
            <div className="space-y-6 print-area">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            Trial Balance
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Verify that total ledger debits equal total credits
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
                            <Printer size={14} className="size-3.5" />
                            <span>Print</span>
                        </Button>
                    </div>
                </div>

                {/* Unified Reconciliation Strip */}
                <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 grid grid-cols-2 xl:grid-cols-4 divide-y xl:divide-y-0 sm:divide-x divide-slate-200/90 dark:divide-slate-800">
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Active Accounts
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatNumber(activeAccountsCount)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Total Debits
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatAmount(totalDebits)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Total Credits
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatAmount(totalCredits)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Difference
                        </p>
                        <div className="flex items-center justify-between gap-2 mt-1">
                            <p
                                className={`font-mono text-sm font-semibold tabular-nums sm:text-xl ${
                                    isBalanced
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : "text-rose-700 dark:text-rose-400"
                                }`}
                            >
                                {formatAmount(variance)}
                            </p>
                            <span
                                className={`inline-flex items-center gap-1 text-xs font-medium ${
                                    isBalanced
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : "text-rose-700 dark:text-rose-400"
                                }`}
                            >
                                {isBalanced ? (
                                    <CheckCircle2 size={14} />
                                ) : (
                                    <AlertTriangle size={14} />
                                )}
                                <span className="hidden sm:inline">
                                    {isBalanced ? "Reconciled" : "Unbalanced"}
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                {showDetails && (
                    <div className="flex flex-col md:flex-row gap-3 print-hidden">
                        <div className="relative flex-1">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <Input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search accounts by name or code..."
                                className="h-10 pl-9"
                            />
                        </div>
                        <Select
                            value={filterType}
                            onValueChange={(value) =>
                                setFilterType(value as AccountTypeFilter)
                            }
                        >
                            <SelectTrigger className="h-10 w-full md:w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All Account Types
                                </SelectItem>
                                <SelectItem value="asset">Assets</SelectItem>
                                <SelectItem value="liability">
                                    Liabilities
                                </SelectItem>
                                <SelectItem value="equity">Equity</SelectItem>
                                <SelectItem value="revenue">Revenue</SelectItem>
                                <SelectItem value="expense">
                                    Expenses
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={`${sortBy}-${sortOrder}`}
                            onValueChange={(value) => {
                                if (!value) return;
                                const [field, order] = value.split("-");
                                if (
                                    [
                                        "code",
                                        "name",
                                        "debit",
                                        "credit",
                                        "balance",
                                    ].includes(field) &&
                                    (order === "asc" || order === "desc")
                                ) {
                                    setSortBy(field as SortField);
                                    setSortOrder(order);
                                }
                            }}
                        >
                            <SelectTrigger className="h-10 w-full md:w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="code-asc">
                                    Code (Asc)
                                </SelectItem>
                                <SelectItem value="code-desc">
                                    Code (Desc)
                                </SelectItem>
                                <SelectItem value="name-asc">
                                    Name (A–Z)
                                </SelectItem>
                                <SelectItem value="name-desc">
                                    Name (Z–A)
                                </SelectItem>
                                <SelectItem value="debit-desc">
                                    Debit (High–Low)
                                </SelectItem>
                                <SelectItem value="debit-asc">
                                    Debit (Low–High)
                                </SelectItem>
                                <SelectItem value="credit-desc">
                                    Credit (High–Low)
                                </SelectItem>
                                <SelectItem value="credit-asc">
                                    Credit (Low–High)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {/* Trial Balance Table */}
                {showDetails ? (
                    <section className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <Table className="text-sm">
                                <TableHeader>
                                    <TableRow className="border-b border-slate-200/90 bg-slate-50/70 text-left text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                                        <TableHead className="h-auto w-24 px-3 py-2.5">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    handleSort("code")
                                                }
                                                className="h-auto px-2 py-1 text-xs"
                                            >
                                                Code
                                                <ArrowUpDown size={12} />
                                            </Button>
                                        </TableHead>
                                        <TableHead className="h-auto px-3 py-2.5">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    handleSort("name")
                                                }
                                                className="h-auto px-2 py-1 text-xs"
                                            >
                                                Account Name
                                                <ArrowUpDown size={12} />
                                            </Button>
                                        </TableHead>
                                        <TableHead className="h-auto w-28 px-3 py-2.5">
                                            Type
                                        </TableHead>
                                        <TableHead className="h-auto w-40 px-3 py-2.5 text-right">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    handleSort("debit")
                                                }
                                                className="ml-auto h-auto px-2 py-1 text-xs"
                                            >
                                                Debit
                                                <ArrowUpDown size={12} />
                                            </Button>
                                        </TableHead>
                                        <TableHead className="h-auto w-40 px-3 py-2.5 text-right">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    handleSort("credit")
                                                }
                                                className="ml-auto h-auto px-2 py-1 text-xs"
                                            >
                                                Credit
                                                <ArrowUpDown size={12} />
                                            </Button>
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                                    {processedData.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="px-5 py-12 text-center"
                                            >
                                                <FileText
                                                    size={22}
                                                    className="mx-auto mb-2 text-slate-400"
                                                />
                                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                                    No account balances to
                                                    display
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                    Record journal entries or
                                                    adjust your filters.
                                                </p>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        processedData.map((item, idx) => (
                                            <TableRow
                                                key={item.account?.id || idx}
                                                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                                            >
                                                <TableCell className="px-5 py-2.5 font-mono text-xs font-medium text-teal-700 dark:text-teal-400 tabular-nums">
                                                    {item.account?.code || "—"}
                                                </TableCell>
                                                <TableCell className="px-5 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                                                    {item.account?.name ||
                                                        "Unknown Account"}
                                                </TableCell>
                                                <TableCell className="px-5 py-2.5">
                                                    {item.account?.type && (
                                                        <span
                                                            className={`text-xs font-medium capitalize ${
                                                                TYPE_TEXT_STYLES[
                                                                    item.account
                                                                        .type
                                                                ] ||
                                                                "text-slate-500 dark:text-slate-400"
                                                            }`}
                                                        >
                                                            {item.account.type}
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="px-5 py-2.5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                                    {(item.debit || 0) > 0
                                                        ? formatAmount(
                                                              item.debit,
                                                          )
                                                        : "—"}
                                                </TableCell>
                                                <TableCell className="px-5 py-2.5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                                    {(item.credit || 0) > 0
                                                        ? formatAmount(
                                                              item.credit,
                                                          )
                                                        : "—"}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                                <TableFooter>
                                    <TableRow className="border-t-2 border-slate-300 bg-slate-50/80 font-semibold dark:border-slate-700 dark:bg-slate-900/60">
                                        <TableCell
                                            colSpan={3}
                                            className="px-5 py-3 text-right text-sm text-slate-700 dark:text-slate-300"
                                        >
                                            Totals
                                        </TableCell>
                                        <TableCell className="px-5 py-3 text-right font-mono text-base text-slate-900 dark:text-slate-100 tabular-nums">
                                            {formatAmount(totalDebits)}
                                        </TableCell>
                                        <TableCell className="px-5 py-3 text-right font-mono text-base text-slate-900 dark:text-slate-100 tabular-nums">
                                            {formatAmount(totalCredits)}
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </div>
                    </section>
                ) : (
                    <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 py-12 px-6 text-center">
                        <EyeOff
                            size={22}
                            className="mx-auto mb-2 text-slate-400"
                        />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Trial balance details are hidden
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

export default TrialBalance;
