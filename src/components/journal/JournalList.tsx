import { useMemo, useState } from "react";
import { Edit2, Trash2, FileText, Search, Plus } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { Account, JournalEntry } from "@/lib/types";

interface JournalListProps {
    entries?: JournalEntry[];
    accounts?: Account[];
    editEntry: (entry: JournalEntry, isAdjusting: boolean) => void;
    deleteEntry: (id: number, isAdjusting: boolean) => Promise<void>;
    isAdjusting: boolean;
    onNewEntry?: () => void;
}

const JournalList = ({
    entries = [],
    accounts = [],
    editEntry,
    deleteEntry,
    isAdjusting,
    onNewEntry,
}: JournalListProps) => {
    const { formatAmount } = useCurrency();
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [pendingDelete, setPendingDelete] = useState<JournalEntry | null>(
        null,
    );
    const [isDeleting, setIsDeleting] = useState<boolean>(false);
    const accountsById = useMemo(
        () => new Map(accounts.map((account) => [account.id, account])),
        [accounts],
    );

    const filteredEntries = useMemo<JournalEntry[]>(() => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return entries;
        return entries.filter((entry) => {
            if (
                entry.description?.toLowerCase().includes(term) ||
                entry.date?.toLowerCase().includes(term)
            ) {
                return true;
            }
            return entry.lines?.some((line) => {
                const account = accountsById.get(
                    parseInt(String(line.accountId), 10),
                );
                return (
                    account?.name?.toLowerCase().includes(term) ||
                    String(account?.code || "").includes(term)
                );
            });
        });
    }, [entries, accountsById, searchTerm]);

    if (entries.length === 0) {
        return (
            <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 py-14 px-6 text-center">
                <div className="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-500 dark:text-slate-400">
                    <FileText size={18} />
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    No {isAdjusting ? "adjusting" : "journal"} entries recorded
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                    Record your first balanced double-entry transaction to
                    update the ledger and statements.
                </p>
                {onNewEntry && (
                    <Button
                        type="button"
                        onClick={onNewEntry}
                        className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors"
                    >
                        <Plus size={14} />
                        <span>New Entry</span>
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter entries by date, description, or account..."
                    className="w-full pl-9 pr-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
            </div>

            {filteredEntries.length === 0 ? (
                <div className="rounded-lg bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 py-10 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    No entries match &ldquo;{searchTerm}&rdquo;.
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredEntries.map((entry) => {
                        const totalDebit = entry.lines.reduce(
                            (sum, l) =>
                                sum + (parseFloat(String(l.debit)) || 0),
                            0,
                        );
                        const totalCredit = entry.lines.reduce(
                            (sum, l) =>
                                sum + (parseFloat(String(l.credit)) || 0),
                            0,
                        );

                        return (
                            <Card
                                role="article"
                                key={entry.id}
                                className="overflow-hidden"
                            >
                                {/* Entry Header */}
                                <div className="px-5 py-3 border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                                {entry.date}
                                            </span>
                                            <span className="text-slate-300 dark:text-slate-700">
                                                ·
                                            </span>
                                            <span className="font-medium text-teal-700 dark:text-teal-400">
                                                {isAdjusting
                                                    ? "Adjusting"
                                                    : "Journal"}
                                            </span>
                                        </div>
                                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                                            {entry.description}
                                        </h3>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                editEntry(entry, isAdjusting)
                                            }
                                        >
                                            <Edit2 />
                                            <span>Edit</span>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={() =>
                                                setPendingDelete(entry)
                                            }
                                        >
                                            <Trash2 />
                                            <span>Delete</span>
                                        </Button>
                                    </div>
                                </div>

                                {/* Entry Lines */}
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="text-xs text-muted-foreground">
                                                <TableHead className="px-5 py-2">
                                                    Account
                                                </TableHead>
                                                <TableHead className="w-24 px-5 py-2">
                                                    Code
                                                </TableHead>
                                                <TableHead className="w-36 px-5 py-2 text-right">
                                                    Debit
                                                </TableHead>
                                                <TableHead className="w-36 px-5 py-2 text-right">
                                                    Credit
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody className="divide-y divide-border">
                                            {entry.lines.map((line, index) => {
                                                const account =
                                                    accountsById.get(
                                                        parseInt(
                                                            String(
                                                                line.accountId,
                                                            ),
                                                            10,
                                                        ),
                                                    );
                                                const debitVal =
                                                    parseFloat(
                                                        String(line.debit),
                                                    ) || 0;
                                                const creditVal =
                                                    parseFloat(
                                                        String(line.credit),
                                                    ) || 0;

                                                return (
                                                    <TableRow key={index}>
                                                        <TableCell
                                                            className={`px-5 py-2 font-medium ${
                                                                creditVal > 0 &&
                                                                debitVal === 0
                                                                    ? "pl-9"
                                                                    : ""
                                                            }`}
                                                        >
                                                            {account?.name ||
                                                                line.accountName ||
                                                                "Unknown Account"}
                                                        </TableCell>
                                                        <TableCell className="px-5 py-2 font-mono text-xs tabular-nums text-muted-foreground">
                                                            {account?.code ||
                                                                "—"}
                                                        </TableCell>
                                                        <TableCell className="px-5 py-2 text-right font-mono tabular-nums">
                                                            {debitVal > 0
                                                                ? formatAmount(
                                                                      debitVal,
                                                                  )
                                                                : "—"}
                                                        </TableCell>
                                                        <TableCell className="px-5 py-2 text-right font-mono tabular-nums">
                                                            {creditVal > 0
                                                                ? formatAmount(
                                                                      creditVal,
                                                                  )
                                                                : "—"}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Footer Summary */}
                                <div className="px-5 py-2 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                                    <span className="text-slate-500 dark:text-slate-400">
                                        {entry.lines.length} line
                                        {entry.lines.length !== 1 ? "s" : ""}
                                    </span>
                                    <div className="flex items-center gap-5 font-mono tabular-nums">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Debit:{" "}
                                            <strong className="text-slate-900 dark:text-slate-100">
                                                {formatAmount(totalDebit)}
                                            </strong>
                                        </span>
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Credit:{" "}
                                            <strong className="text-slate-900 dark:text-slate-100">
                                                {formatAmount(totalCredit)}
                                            </strong>
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}

            <Dialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setPendingDelete(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Delete {isAdjusting ? "Adjusting" : "Journal"} Entry
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-medium text-foreground">
                                {pendingDelete?.description || "this entry"}
                            </span>
                            ? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => setPendingDelete(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={() => {
                                if (!pendingDelete) return;
                                setIsDeleting(true);
                                void deleteEntry(
                                    pendingDelete.id,
                                    isAdjusting,
                                ).finally(() => {
                                    setIsDeleting(false);
                                    setPendingDelete(null);
                                });
                            }}
                        >
                            {isDeleting ? "Deleting..." : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default JournalList;
