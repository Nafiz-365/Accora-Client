import { Plus } from "lucide-react";
import JournalEntryForm from "./JournalEntryForm";
import JournalList from "./JournalList";
import { Button } from "@/components/ui/button";
import type { JournalProps } from "@/lib/types";

const Journal = ({
    isAdjusting,
    entries = [],
    showForm,
    setShowForm,
    newEntry,
    setNewEntry,
    accounts,
    saveJournalEntry,
    saveAdjustingEntry,
    resetForm,
    editEntry,
    deleteEntry,
    editingEntry,
    isSaving = false,
}: JournalProps) => {
    const title = isAdjusting ? "Adjusting Entries" : "Journal Entries";
    const subtitle = isAdjusting
        ? "End-of-period accruals, deferrals, and ledger corrections"
        : "Record and review balanced double-entry transactions";
    const saveEntry = isAdjusting ? saveAdjustingEntry : saveJournalEntry;
    const isEditing =
        !!editingEntry && editingEntry.isAdjusting === isAdjusting;
    const formVisible = showForm && (isEditing || !editingEntry);

    const openNewForm = (): void => {
        resetForm();
        setShowForm(true);
    };

    const cancelForm = (): void => {
        resetForm();
        setShowForm(false);
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                        {title}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {subtitle}
                    </p>
                </div>

                {!formVisible && (
                    <Button
                        type="button"
                        onClick={openNewForm}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors whitespace-nowrap shrink-0"
                    >
                        <Plus size={15} />
                        <span>New Entry</span>
                    </Button>
                )}
            </div>

            {formVisible ? (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    <div className="xl:col-span-5">
                        <JournalEntryForm
                            newEntry={newEntry}
                            setNewEntry={setNewEntry}
                            accounts={accounts}
                            saveEntry={saveEntry}
                            cancelForm={cancelForm}
                            isAdjusting={isAdjusting}
                            isEditing={isEditing}
                            isSaving={isSaving}
                        />
                    </div>
                    <div className="xl:col-span-7">
                        <JournalList
                            entries={entries}
                            accounts={accounts}
                            editEntry={editEntry}
                            deleteEntry={deleteEntry}
                            isAdjusting={isAdjusting}
                            onNewEntry={openNewForm}
                        />
                    </div>
                </div>
            ) : (
                <JournalList
                    entries={entries}
                    accounts={accounts}
                    editEntry={editEntry}
                    deleteEntry={deleteEntry}
                    isAdjusting={isAdjusting}
                    onNewEntry={openNewForm}
                />
            )}
        </div>
    );
};

export default Journal;
