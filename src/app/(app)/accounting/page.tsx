"use client";

import Accounting from "@/components/accounting/Accounting";
import { useLedger } from "@/context/LedgerContext";

export default function AccountingPage() {
    const { accounts, balances, newAccount, setNewAccount, addNewAccount } =
        useLedger();

    return (
        <Accounting
            accounts={accounts}
            balances={balances}
            newAccount={newAccount}
            setNewAccount={setNewAccount}
            addNewAccount={addNewAccount}
        />
    );
}
