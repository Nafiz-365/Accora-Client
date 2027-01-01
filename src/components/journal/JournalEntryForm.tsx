import { useMemo, type Dispatch, type SetStateAction } from "react";
import {
    Plus,
    Trash2,
    X,
    Search,
    CheckCircle2,
    AlertTriangle,
} from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Command,
    CommandGroup,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateJournalEntryTotals } from "@/lib/journal-entry-totals";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Account, EntryDraft, EntryLineDraft } from "@/lib/types";

interface JournalEntryFormProps {
    newEntry: EntryDraft;
    setNewEntry: Dispatch<SetStateAction<EntryDraft>>;
    accounts?: Account[];
    saveEntry: () => void;
    cancelForm?: () => void;
    isAdjusting: boolean;
    isEditing: boolean;
    isSaving?: boolean;
}

const JournalEntryForm = ({
    newEntry,
    setNewEntry,
    accounts = [],
    saveEntry,
    cancelForm,
    isAdjusting,
    isEditing,
    isSaving = false,
}: JournalEntryFormProps) => {
    const { formatAmount } = useCurrency();

    const currentEntry = useMemo<EntryDraft>(
        () => newEntry || ({} as EntryDraft),
        [newEntry],
    );
    const currentLines = useMemo<EntryLineDraft[]>(
        () => currentEntry.lines || [],
        [currentEntry],
    );

    const title = isAdjusting
        ? isEditing
            ? "Edit Adjusting Entry"
            : "New Adjusting Entry"
        : isEditing
          ? "Edit Journal Entry"
          : "New Journal Entry";

    const updateEntry = (updates: Partial<EntryDraft>): void => {
        setNewEntry({
            ...currentEntry,
            ...updates,
        });
    };

    const updateLines = (lines: EntryLineDraft[]): void => {
        updateEntry({ lines });
    };

    const addLine = (): void => {
        updateLines([
            ...currentLines,
            {
                accountId: "",
                accountName: "",
                entryType: "debit",
                debit: "",
                credit: "",
            },
        ]);
    };

    const removeLine = (index: number): void => {
        if (currentLines.length <= 2) return;
        updateLines(currentLines.filter((_, i) => i !== index));
    };

    const handleAccountTextChange = (index: number, value: string): void => {
        const updatedLines = [...currentLines];
        updatedLines[index] = {
            ...updatedLines[index],
            accountName: value,
            accountId: "",
        };
        updateLines(updatedLines);
    };

    const handleAccountSelect = (index: number, account: Account): void => {
        const updatedLines = [...currentLines];
        updatedLines[index] = {
            ...updatedLines[index],
            accountId: String(account.id),
            accountName: account.name,
        };
        updateLines(updatedLines);
    };

    const clearAccountName = (index: number): void => {
        const updatedLines = [...currentLines];
        updatedLines[index] = {
            ...updatedLines[index],
            accountId: "",
            accountName: "",
        };
        updateLines(updatedLines);
    };

    const handleEntryTypeChange = (
        index: number,
        value: "debit" | "credit",
    ): void => {
        const updatedLines = [...currentLines];
        const line = { ...updatedLines[index] };
        const currentAmount = line.debit || line.credit || "";
        line.entryType = value;
        if (value === "debit") {
            line.debit = currentAmount;
            line.credit = "";
        } else {
            line.credit = currentAmount;
            line.debit = "";
        }
        updatedLines[index] = line;

        if (updatedLines.length === 2) {
            const otherIndex = index === 0 ? 1 : 0;
            const otherLine = updatedLines[otherIndex];
            if (!otherLine.debit && !otherLine.credit) {
                updatedLines[otherIndex] = {
                    ...otherLine,
                    entryType: value === "debit" ? "credit" : "debit",
                };
            }
        }

        updateLines(updatedLines);
    };

    const handleAmountChange = (index: number, value: string): void => {
        const updatedLines = [...currentLines];
        const line = { ...updatedLines[index] };
        const [whole, ...fraction] = value.replace(/[^0-9.]/g, "").split(".");
        const cleaned =
            fraction.length > 0 ? `${whole}.${fraction.join("")}` : whole;
        const entryType: "debit" | "credit" =
            line.entryType || (line.credit && !line.debit ? "credit" : "debit");
        line.entryType = entryType;

        if (entryType === "credit") {
            line.credit = cleaned;
            line.debit = "";
        } else {
            line.debit = cleaned;
            line.credit = "";
        }
        updatedLines[index] = line;
        updateLines(updatedLines);
    };

    const linesSuggestions = useMemo<Account[][]>(() => {
        return currentLines.map((line) => {
            if (line.accountId) return [];
            const term = (line.accountName || "").trim().toLowerCase();
            if (!term) return [];
            return accounts
                .filter(
                    (acc) =>
                        acc.name.toLowerCase().includes(term) ||
                        String(acc.code).toLowerCase().includes(term),
                )
                .slice(0, 6);
        });
    }, [currentLines, accounts]);

    const totals = useMemo(
        () => calculateJournalEntryTotals(currentLines),
        [currentLines],
    );

    return (
        <Card className="overflow-visible">
            <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-3.5">
                <CardTitle className="font-display text-base font-semibold">
                    {title}
                </CardTitle>
                {cancelForm && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={cancelForm}
                    >
                        <X />
                        <span>Cancel</span>
                    </Button>
                )}
            </CardHeader>

            <CardContent className="space-y-5 p-5">
                {/* Date & Description */}
                <div className="space-y-3">
                    <div>
                        <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Date
                        </Label>
                        <Input
                            type="date"
                            value={currentEntry.date || ""}
                            onChange={(e) =>
                                updateEntry({ date: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                        />
                    </div>
                    <div>
                        <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Description
                        </Label>
                        <Input
                            type="text"
                            value={currentEntry.description || ""}
                            onChange={(e) =>
                                updateEntry({ description: e.target.value })
                            }
                            placeholder="e.g., Monthly office rent payment"
                            className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                        />
                    </div>
                </div>

                {/* Journal Lines */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                Line Items
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                Amounts in USD
                            </span>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={addLine}
                        >
                            <Plus />
                            <span>Add Line</span>
                        </Button>
                    </div>

                    <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border-y border-slate-200/80 dark:border-slate-800">
                        {currentLines.map((line, index) => {
                            const selectedAccount = accounts.find(
                                (acc) =>
                                    acc.id === parseInt(line.accountId, 10),
                            );
                            const searchText =
                                line.accountName || selectedAccount?.name || "";
                            const isAccountSelected = !!line.accountId;
                            const entryType: "debit" | "credit" =
                                line.entryType ||
                                (line.credit && !line.debit
                                    ? "credit"
                                    : "debit");
                            const amount =
                                entryType === "debit"
                                    ? line.debit || ""
                                    : line.credit || "";
                            const suggestions = linesSuggestions[index] || [];

                            return (
                                <div key={index} className="py-3 space-y-2">
                                    {/* Account Search */}
                                    <div className="relative">
                                        <Search
                                            size={14}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                                        />
                                        <Input
                                            type="text"
                                            value={searchText}
                                            onChange={(e) =>
                                                handleAccountTextChange(
                                                    index,
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Search account by name or code..."
                                            readOnly={isAccountSelected}
                                            className={`w-full pl-8 pr-8 py-1.5 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                                                isAccountSelected
                                                    ? "border-teal-500/50 bg-teal-50/40 dark:bg-teal-950/25 text-teal-900 dark:text-teal-200 font-medium"
                                                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400"
                                            }`}
                                        />
                                        {isAccountSelected && (
                                            <Button
                                                type="button"
                                                onClick={() =>
                                                    clearAccountName(index)
                                                }
                                                variant="ghost"
                                                size="icon-xs"
                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                                                aria-label="Clear selected account"
                                            >
                                                <X size={14} />
                                            </Button>
                                        )}

                                        {suggestions.length > 0 &&
                                            !isAccountSelected && (
                                                <Command
                                                    shouldFilter={false}
                                                    className="absolute left-0 right-0 top-full z-30 mt-1 h-auto max-h-56 rounded-md border shadow-lg"
                                                >
                                                    <CommandList className="max-h-56">
                                                        <CommandGroup>
                                                            {suggestions.map(
                                                                (acc) => (
                                                                    <CommandItem
                                                                        key={
                                                                            acc.id
                                                                        }
                                                                        value={`${acc.name} ${acc.code}`}
                                                                        onSelect={() =>
                                                                            handleAccountSelect(
                                                                                index,
                                                                                acc,
                                                                            )
                                                                        }
                                                                    >
                                                                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                                                                            {
                                                                                acc.name
                                                                            }
                                                                        </span>
                                                                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 ml-2 shrink-0">
                                                                            {
                                                                                acc.code
                                                                            }
                                                                        </span>
                                                                    </CommandItem>
                                                                ),
                                                            )}
                                                        </CommandGroup>
                                                    </CommandList>
                                                </Command>
                                            )}
                                    </div>

                                    {/* Debit/Credit + Amount + Remove */}
                                    <div className="grid grid-cols-12 gap-2 items-center">
                                        <div className="col-span-5">
                                            <Select
                                                value={entryType}
                                                onValueChange={(value) => {
                                                    if (
                                                        value === "debit" ||
                                                        value === "credit"
                                                    ) {
                                                        handleEntryTypeChange(
                                                            index,
                                                            value,
                                                        );
                                                    }
                                                }}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="debit">
                                                        Debit
                                                    </SelectItem>
                                                    <SelectItem value="credit">
                                                        Credit
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="col-span-5">
                                            <Input
                                                type="text"
                                                inputMode="decimal"
                                                placeholder="0.00"
                                                value={amount}
                                                onChange={(e) =>
                                                    handleAmountChange(
                                                        index,
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-right text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
                                            />
                                        </div>
                                        <div className="col-span-2 flex justify-end">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                onClick={() =>
                                                    removeLine(index)
                                                }
                                                disabled={
                                                    currentLines.length <= 2
                                                }
                                                className="text-muted-foreground hover:text-destructive"
                                                title={
                                                    currentLines.length <= 2
                                                        ? "Minimum 2 lines required"
                                                        : "Remove line"
                                                }
                                                aria-label="Remove line"
                                            >
                                                <Trash2 size={14} />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Live Balance Summary */}
                <div className="space-y-1.5 text-xs pt-1">
                    <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">
                            Total Debits
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                            {formatAmount(totals.debit)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">
                            Total Credits
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                            {formatAmount(totals.credit)}
                        </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">
                            Status
                        </span>
                        {totals.isBalanced ? (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 size={13} />
                                Balanced
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400 font-mono tabular-nums">
                                <AlertTriangle size={13} />
                                {totals.hasInvalidLine
                                    ? "Review line items"
                                    : totals.debit === 0 && totals.credit === 0
                                      ? "Enter amounts"
                                      : `Diff ${formatAmount(totals.diff)}`}
                            </span>
                        )}
                    </div>
                </div>

                {/* Submit Actions */}
                <div className="flex items-center justify-end gap-2 pt-1">
                    {cancelForm && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={cancelForm}
                        >
                            Cancel
                        </Button>
                    )}
                    <Button
                        type="button"
                        onClick={saveEntry}
                        disabled={isSaving}
                        className="px-4"
                    >
                        {isSaving
                            ? "Saving..."
                            : isEditing
                              ? "Update Entry"
                              : "Save Entry"}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default JournalEntryForm;
