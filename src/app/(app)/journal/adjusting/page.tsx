"use client";

import Journal from "@/components/journal/Journal";
import { useLedger } from "@/context/LedgerContext";

export default function AdjustingEntriesPage() {
    const {
        adjustingEntries,
        showAdjustingForm,
        setShowAdjustingForm,
        newEntry,
        setNewEntry,
        accounts,
        saveJournalEntry,
        saveAdjustingEntry,
        resetForm,
        editEntry,
        deleteEntry,
        editingEntry,
        isSavingEntry,
    } = useLedger();

    return (
        <Journal
            isAdjusting={true}
            entries={adjustingEntries}
            showForm={showAdjustingForm}
            setShowForm={setShowAdjustingForm}
            newEntry={newEntry}
            setNewEntry={setNewEntry}
            accounts={accounts}
            saveJournalEntry={saveJournalEntry}
            saveAdjustingEntry={saveAdjustingEntry}
            resetForm={resetForm}
            editEntry={editEntry}
            deleteEntry={deleteEntry}
            editingEntry={editingEntry}
            isSaving={isSavingEntry}
        />
    );
}
