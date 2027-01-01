"use client";

import Dashboard from "@/components/dashboard/Dashboard";
import { useLedger } from "@/context/LedgerContext";
import { useTabNav } from "@/hooks/use-tab-nav";

export default function DashboardPage() {
    const {
        accounts,
        journalEntries,
        adjustingEntries,
        getTotalAssets,
        getTotalLiabilities,
        getTotalEquity,
        incomeStatement,
        startNewEntry,
    } = useLedger();
    const navigate = useTabNav();

    return (
        <Dashboard
            getTotalAssets={getTotalAssets}
            getTotalLiabilities={getTotalLiabilities}
            getTotalEquity={getTotalEquity}
            incomeStatement={incomeStatement}
            journalEntries={journalEntries}
            adjustingEntries={adjustingEntries}
            accounts={accounts}
            onNavigate={navigate}
            onNewJournalEntry={() => {
                startNewEntry();
                navigate("journal");
            }}
        />
    );
}
