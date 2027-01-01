"use client";

import GeneralLedger from "@/components/reports/GeneralLedger";
import { useLedger } from "@/context/LedgerContext";

export default function GeneralLedgerPage() {
    const { accounts, journalEntries, adjustingEntries, balances } =
        useLedger();

    return (
        <GeneralLedger
            accounts={accounts}
            journalEntries={journalEntries}
            adjustingEntries={adjustingEntries}
            balances={balances}
        />
    );
}
