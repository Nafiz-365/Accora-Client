import { memo, useMemo, useState } from "react";
import { Plus, Search, RotateCcw } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { TYPE_TEXT_STYLES } from "@/lib/accounting";
import type { AccountType, AccountingProps } from "@/lib/types";

type TypeFilter = AccountType | "all";

interface TypeOption {
    value: TypeFilter;
    label: string;
}

const TYPE_OPTIONS: TypeOption[] = [
    { value: "all", label: "All Types" },
    { value: "asset", label: "Asset" },
    { value: "liability", label: "Liability" },
    { value: "equity", label: "Equity" },
    { value: "revenue", label: "Revenue" },
    { value: "expense", label: "Expense" },
];

interface Placeholders {
    code: string;
    name: string;
}

const getPlaceholders = (type: AccountType): Placeholders => {
    const placeholders: Record<AccountType, Placeholders> = {
        asset: { code: "e.g., 1001", name: "e.g., Cash, Accounts Receivable" },
        liability: {
            code: "e.g., 2001",
            name: "e.g., Accounts Payable, Bank Loan",
        },
        equity: {
            code: "e.g., 3001",
            name: "e.g., Owner's Capital, Retained Earnings",
        },
        revenue: {
            code: "e.g., 4001",
            name: "e.g., Sales Revenue, Service Revenue",
        },
        expense: {
            code: "e.g., 5001",
            name: "e.g., Rent Expense, Salary Expense",
        },
    };
    return placeholders[type] || { code: "e.g., 1001", name: "Account name" };
};

const Accounting = memo(function Accounting({
    accounts = [],
    balances = {},
    newAccount,
    setNewAccount,
    addNewAccount,
}: AccountingProps) {
    const { formatAmount, formatNumber } = useCurrency();
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

    const placeholders = getPlaceholders(newAccount.type);

    const filteredAccounts = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return [...accounts]
            .filter((acc) => {
                const matchesType =
                    typeFilter === "all" || acc.type === typeFilter;
                const matchesSearch =
                    !term ||
                    acc.name?.toLowerCase().includes(term) ||
                    String(acc.code || "")
                        .toLowerCase()
                        .includes(term);
                return matchesType && matchesSearch;
            })
            .sort((a, b) =>
                String(a.code || "").localeCompare(String(b.code || "")),
            );
    }, [accounts, searchTerm, typeFilter]);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                        Chart of Accounts
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Manage ledger account classifications, codes, and live
                        balances
                    </p>
                </div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatNumber(accounts.length)} accounts
                </div>
            </div>

            {/* Add New Account Card */}
            <Card className="gap-0 p-5 sm:p-6">
                <div className="mb-4">
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                        Add Account
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Create a custom account to categorize transactions in
                        your ledger
                    </p>
                </div>

                <form onSubmit={addNewAccount} className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div>
                            <Label
                                htmlFor="accType"
                                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                            >
                                Account Type
                            </Label>
                            <Select
                                value={newAccount.type}
                                onValueChange={(value) => {
                                    const option = TYPE_OPTIONS.find(
                                        (candidate) =>
                                            candidate.value === value,
                                    );
                                    if (option && option.value !== "all") {
                                        setNewAccount({
                                            ...newAccount,
                                            type: option.value,
                                        });
                                    }
                                }}
                            >
                                <SelectTrigger id="accType" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {TYPE_OPTIONS.filter(
                                        (option) => option.value !== "all",
                                    ).map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label
                                htmlFor="accCode"
                                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                            >
                                Account Code
                            </Label>
                            <Input
                                id="accCode"
                                type="text"
                                value={newAccount.code}
                                onChange={(e) =>
                                    setNewAccount({
                                        ...newAccount,
                                        code: e.target.value,
                                    })
                                }
                                placeholder={placeholders.code}
                                required
                                className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                        </div>

                        <div>
                            <Label
                                htmlFor="accName"
                                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                            >
                                Account Name
                            </Label>
                            <Input
                                id="accName"
                                type="text"
                                value={newAccount.name}
                                onChange={(e) =>
                                    setNewAccount({
                                        ...newAccount,
                                        name: e.target.value,
                                    })
                                }
                                placeholder={placeholders.name}
                                required
                                className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button type="submit" className="whitespace-nowrap">
                            <Plus />
                            <span>Add Account</span>
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setNewAccount({
                                    code: "",
                                    name: "",
                                    type: "asset",
                                })
                            }
                        >
                            <RotateCcw />
                            <span>Reset</span>
                        </Button>
                    </div>
                </form>
            </Card>

            {/* Chart of Accounts Directory */}
            <Card className="gap-0 overflow-hidden p-0">
                <div className="p-4 sm:px-5 border-b border-slate-200/90 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 self-start">
                        {TYPE_OPTIONS.map((opt) => (
                            <Button
                                key={opt.value}
                                type="button"
                                variant={
                                    typeFilter === opt.value
                                        ? "secondary"
                                        : "ghost"
                                }
                                size="sm"
                                onClick={() => setTypeFilter(opt.value)}
                                className="h-7 rounded px-3 text-xs"
                            >
                                {opt.label}
                            </Button>
                        ))}
                    </div>

                    <div className="relative w-full lg:w-72">
                        <Search
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <Input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search code or account name..."
                            className="w-full pl-9 pr-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto max-h-135">
                    <Table className="text-sm">
                        <TableHeader className="sticky top-0 z-10 bg-muted/50 text-xs text-muted-foreground">
                            <TableRow>
                                <TableHead className="w-24 px-5 py-2.5">
                                    Code
                                </TableHead>
                                <TableHead className="px-5 py-2.5">
                                    Account Name
                                </TableHead>
                                <TableHead className="w-28 px-5 py-2.5">
                                    Type
                                </TableHead>
                                <TableHead className="w-40 px-5 py-2.5">
                                    Statement
                                </TableHead>
                                <TableHead className="w-28 px-5 py-2.5">
                                    Normal Side
                                </TableHead>
                                <TableHead className="w-36 px-5 py-2.5 text-right">
                                    Balance
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAccounts.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="py-10 text-center text-muted-foreground"
                                    >
                                        No accounts match your current search or
                                        type filter.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAccounts.map((acc) => {
                                    const isBalanceSheet =
                                        acc.type === "asset" ||
                                        acc.type === "liability" ||
                                        acc.type === "equity";
                                    const normalSide =
                                        acc.type === "asset" ||
                                        acc.type === "expense"
                                            ? "Debit"
                                            : "Credit";
                                    const bal = balances[acc.id] || 0;

                                    return (
                                        <TableRow key={acc.id || acc.code}>
                                            <TableCell className="px-5 py-2.5 font-mono text-xs font-medium text-primary tabular-nums">
                                                {acc.code}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 font-medium">
                                                {acc.name}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5">
                                                <span
                                                    className={`text-xs font-medium capitalize ${
                                                        TYPE_TEXT_STYLES[
                                                            acc.type
                                                        ] ||
                                                        "text-slate-500 dark:text-slate-400"
                                                    }`}
                                                >
                                                    {acc.type}
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 text-xs text-muted-foreground">
                                                {isBalanceSheet
                                                    ? "Balance Sheet"
                                                    : "Income Statement"}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 text-xs text-muted-foreground">
                                                {normalSide}
                                            </TableCell>
                                            <TableCell className="px-5 py-2.5 text-right font-mono font-medium tabular-nums">
                                                {formatAmount(bal)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </div>
    );
});

Accounting.displayName = "Accounting";

export default Accounting;
