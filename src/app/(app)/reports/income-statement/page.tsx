"use client";

import IncomeStatement from "@/components/reports/IncomeStatement";
import { useLedger } from "@/context/LedgerContext";

export default function IncomeStatementPage() {
    const { accounts, balances, incomeStatement } = useLedger();

    return (
        <IncomeStatement
            accounts={accounts}
            balances={balances}
            incomeStatement={incomeStatement}
        />
    );
}
