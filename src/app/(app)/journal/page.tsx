"use client";

import Journal from "@/components/journal/Journal";
import { useLedger } from "@/context/LedgerContext";

export default function JournalPage() {
    const {
        journalEntries,
        showJournalForm,
        setShowJournalForm,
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
            isAdjusting={false}
            entries={journalEntries}
            showForm={showJournalForm}
            setShowForm={setShowJournalForm}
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
