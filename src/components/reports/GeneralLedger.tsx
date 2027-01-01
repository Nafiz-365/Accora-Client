import { useMemo, useState, type JSX } from "react";
import {
    Eye,
    EyeOff,
    Search,
    Printer,
    ChevronDown,
    FileText,
    ChevronsUpDown,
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
import type { AccountType, GeneralLedgerProps } from "@/lib/types";

type AccountTypeFilter = "all" | AccountType;

const GeneralLedger = ({
    accounts = [],
    journalEntries = [],
    adjustingEntries = [],
    balances = {},
}: GeneralLedgerProps): JSX.Element => {
    const { formatAmount, formatNumber } = useCurrency();
    const [showDetails, setShowDetails] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [filterType, setFilterType] = useState<AccountTypeFilter>("all");
    const [expandedAccounts, setExpandedAccounts] = useState<Set<number>>(
        new Set<number>(),
    );

    const allEntries = useMemo(
        () => [...journalEntries, ...adjustingEntries],
        [journalEntries, adjustingEntries],
    );

    const accountsWithActivity = useMemo(
        () =>
            new Set(
                allEntries.flatMap((entry) =>
                    entry.lines.map((line) =>
                        parseInt(String(line.accountId), 10),
                    ),
                ),
            ),
        [allEntries],
    );

    const totalAccounts = accounts.length;
    const activeAccounts = accounts.filter(
        (acc) =>
            Math.abs(balances[acc.id] || 0) > 0.001 ||
            accountsWithActivity.has(acc.id),
    ).length;

    const totalDebits = useMemo(
        () =>
            allEntries.reduce(
                (sum, entry) =>
                    sum +
                    entry.lines.reduce(
                        (entrySum, line) =>
                            entrySum + (parseFloat(String(line.debit)) || 0),
                        0,
                    ),
                0,
            ),
        [allEntries],
    );

    const totalCredits = useMemo(
        () =>
            allEntries.reduce(
                (sum, entry) =>
                    sum +
                    entry.lines.reduce(
                        (entrySum, line) =>
                            entrySum + (parseFloat(String(line.credit)) || 0),
                        0,
                    ),
                0,
            ),
        [allEntries],
    );

    const filteredAccounts = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return accounts.filter((account) => {
            const matchesSearch =
                !term ||
                account.name?.toLowerCase().includes(term) ||
                String(account.code || "")
                    .toLowerCase()
                    .includes(term);
            const matchesType =
                filterType === "all" || account.type === filterType;
            const hasActivity =
                Math.abs(balances[account.id] || 0) > 0.001 ||
                accountsWithActivity.has(account.id);
            return matchesSearch && matchesType && hasActivity;
        });
    }, [accounts, searchTerm, filterType, balances, accountsWithActivity]);

    const toggleAccountExpansion = (accountId: number): void => {
        const next = new Set(expandedAccounts);
        if (next.has(accountId)) {
            next.delete(accountId);
        } else {
            next.add(accountId);
        }
        setExpandedAccounts(next);
    };

    const allExpanded =
        filteredAccounts.length > 0 &&
        filteredAccounts.every((a) => expandedAccounts.has(a.id));

    const toggleAllExpanded = (): void => {
        if (allExpanded) {
            setExpandedAccounts(new Set<number>());
        } else {
            setExpandedAccounts(new Set(filteredAccounts.map((a) => a.id)));
        }
    };

    return (
        <>
            <div className="space-y-6 print-area">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                            General Ledger
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Account-level transaction history and closing
                            balances
                        </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 print-hidden">
                        {showDetails && filteredAccounts.length > 0 && (
                            <Button
                                type="button"
                                onClick={toggleAllExpanded}
                                variant="outline"
                                size="sm"
                                className="gap-1.5 text-xs"
                            >
                                <ChevronsUpDown size={14} />
                                <span>
                                    {allExpanded
                                        ? "Collapse All"
                                        : "Expand All"}
                                </span>
                            </Button>
                        )}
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

                {/* Unified Summary Strip */}
                <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 grid grid-cols-2 xl:grid-cols-4 divide-y xl:divide-y-0 sm:divide-x divide-slate-200/90 dark:divide-slate-800">
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Total Accounts
                        </p>
                        <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 sm:text-xl">
                            {formatNumber(totalAccounts)}
                        </p>
                    </div>
                    <div className="p-4">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Active Accounts
                        </p>
                        <p className="font-mono text-sm font-semibold text-teal-700 dark:text-teal-400 tabular-nums mt-1 sm:text-xl">
                            {formatNumber(activeAccounts)}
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
                </div>

                {/* Search & Filter */}
                {showDetails && (
                    <div className="flex flex-col sm:flex-row gap-3 print-hidden">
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
                            <SelectTrigger className="h-10 w-full sm:w-52">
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
                    </div>
                )}

                {/* Accounts List */}
                {showDetails ? (
                    filteredAccounts.length === 0 ? (
                        <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 py-14 px-6 text-center">
                            <div className="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-500 dark:text-slate-400">
                                <FileText size={18} />
                            </div>
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                No active ledger accounts found
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Post journal entries or adjust your search
                                criteria to inspect account activity.
                            </p>
                        </div>
                    ) : (
                        <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/90 dark:divide-slate-800 overflow-hidden">
                            {filteredAccounts.map((account) => {
                                const relevantEntries = allEntries.flatMap(
                                    (entry) =>
                                        entry.lines
                                            .filter(
                                                (line) =>
                                                    parseInt(
                                                        String(line.accountId),
                                                        10,
                                                    ) === account.id,
                                            )
                                            .map((line) => ({
                                                ...line,
                                                date: entry.date,
                                                description: entry.description,
                                            })),
                                );
                                const isExpanded = expandedAccounts.has(
                                    account.id,
                                );
                                const balance = balances[account.id] || 0;

                                return (
                                    <div key={account.id}>
                                        <Button
                                            type="button"
                                            onClick={() =>
                                                toggleAccountExpansion(
                                                    account.id,
                                                )
                                            }
                                            variant="ghost"
                                            className="h-auto w-full justify-between gap-4 rounded-none px-5 py-3.5 text-left"
                                        >
                                            <div className="min-w-0 flex items-center gap-3">
                                                <span className="font-mono text-xs font-medium text-teal-700 dark:text-teal-400 shrink-0 tabular-nums w-12">
                                                    {account.code}
                                                </span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                                    {account.name}
                                                </span>
                                                <span
                                                    className={`hidden sm:inline text-xs font-medium capitalize ${
                                                        TYPE_TEXT_STYLES[
                                                            account.type
                                                        ] ||
                                                        "text-slate-500 dark:text-slate-400"
                                                    }`}
                                                >
                                                    {account.type}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-4 shrink-0">
                                                <div className="text-right">
                                                    <span
                                                        className={`font-mono text-sm font-semibold tabular-nums ${
                                                            balance >= 0
                                                                ? "text-slate-900 dark:text-slate-100"
                                                                : "text-rose-700 dark:text-rose-400"
                                                        }`}
                                                    >
                                                        {formatAmount(
                                                            Math.abs(balance),
                                                        )}
                                                    </span>
                                                </div>
                                                <ChevronDown
                                                    size={15}
                                                    className={`text-slate-400 transition-transform duration-150 print-hidden ${
                                                        isExpanded
                                                            ? "rotate-180"
                                                            : ""
                                                    }`}
                                                />
                                            </div>
                                        </Button>

                                        {isExpanded && (
                                            <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20 overflow-x-auto">
                                                <Table className="text-sm">
                                                    <TableHeader>
                                                        <TableRow className="border-b border-slate-200/80 text-left text-xs font-medium text-slate-500 dark:border-slate-800">
                                                            <TableHead className="h-auto w-32 px-5 py-2">
                                                                Date
                                                            </TableHead>
                                                            <TableHead className="h-auto px-5 py-2">
                                                                Description
                                                            </TableHead>
                                                            <TableHead className="h-auto w-36 px-5 py-2 text-right">
                                                                Debit
                                                            </TableHead>
                                                            <TableHead className="h-auto w-36 px-5 py-2 text-right">
                                                                Credit
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                                                        {relevantEntries.map(
                                                            (line, idx) => {
                                                                const debitVal =
                                                                    parseFloat(
                                                                        String(
                                                                            line.debit,
                                                                        ),
                                                                    ) || 0;
                                                                const creditVal =
                                                                    parseFloat(
                                                                        String(
                                                                            line.credit,
                                                                        ),
                                                                    ) || 0;

                                                                return (
                                                                    <TableRow
                                                                        key={
                                                                            idx
                                                                        }
                                                                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                                                                    >
                                                                        <TableCell className="px-5 py-2 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                                                            {
                                                                                line.date
                                                                            }
                                                                        </TableCell>
                                                                        <TableCell className="px-5 py-2 text-slate-800 dark:text-slate-200">
                                                                            {
                                                                                line.description
                                                                            }
                                                                        </TableCell>
                                                                        <TableCell className="px-5 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                                                            {debitVal >
                                                                            0
                                                                                ? formatAmount(
                                                                                      debitVal,
                                                                                  )
                                                                                : "—"}
                                                                        </TableCell>
                                                                        <TableCell className="px-5 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                                                            {creditVal >
                                                                            0
                                                                                ? formatAmount(
                                                                                      creditVal,
                                                                                  )
                                                                                : "—"}
                                                                        </TableCell>
                                                                    </TableRow>
                                                                );
                                                            },
                                                        )}
                                                    </TableBody>
                                                    <TableFooter>
                                                        <TableRow className="border-t border-slate-200 bg-slate-50/80 font-semibold dark:border-slate-800 dark:bg-slate-900/40">
                                                            <TableCell
                                                                colSpan={2}
                                                                className="px-5 py-2 text-right text-xs text-slate-500 dark:text-slate-400"
                                                            >
                                                                Closing Balance
                                                            </TableCell>
                                                            <TableCell
                                                                colSpan={2}
                                                                className={`px-5 py-2 text-right font-mono tabular-nums ${
                                                                    balance >= 0
                                                                        ? "text-emerald-700 dark:text-emerald-400"
                                                                        : "text-rose-700 dark:text-rose-400"
                                                                }`}
                                                            >
                                                                {formatAmount(
                                                                    Math.abs(
                                                                        balance,
                                                                    ),
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    </TableFooter>
                                                </Table>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )
                ) : (
                    <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 py-12 px-6 text-center">
                        <EyeOff
                            size={22}
                            className="mx-auto mb-2 text-slate-400"
                        />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Ledger details are hidden
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Click Show above to display account transactions.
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

export default GeneralLedger;
