"use client";

import BalanceSheet from "@/components/reports/BalanceSheet";
import { useLedger } from "@/context/LedgerContext";

export default function BalanceSheetPage() {
    const {
        accounts,
        balances,
        getTotalAssets,
        getTotalLiabilities,
        getTotalEquity,
        incomeStatement,
    } = useLedger();

    return (
        <BalanceSheet
            accounts={accounts}
            balances={balances}
            getTotalAssets={getTotalAssets}
            getTotalLiabilities={getTotalLiabilities}
            getTotalEquity={getTotalEquity}
            incomeStatement={incomeStatement}
        />
    );
}
