"use client";

import TrialBalance from "@/components/reports/TrialBalance";
import { useLedger } from "@/context/LedgerContext";

export default function TrialBalancePage() {
    const { trialBalanceData } = useLedger();

    return <TrialBalance trialBalanceData={trialBalanceData} />;
}
