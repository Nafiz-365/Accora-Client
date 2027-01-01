import type { EntryLineDraft } from "@/lib/types";

export interface JournalEntryTotals {
    debit: number;
    credit: number;
    diff: number;
    validLineCount: number;
    hasInvalidLine: boolean;
    isBalanced: boolean;
}

export const calculateJournalEntryTotals = (
    lines: readonly EntryLineDraft[],
): JournalEntryTotals => {
    let debit = 0;
    let credit = 0;
    let validLineCount = 0;
    let hasInvalidLine = false;

    lines.forEach((line) => {
        const debitText = String(line.debit ?? "").trim();
        const creditText = String(line.credit ?? "").trim();
        const debitValue = debitText === "" ? 0 : Number(debitText);
        const creditValue = creditText === "" ? 0 : Number(creditText);
        const debitIsValid = Number.isFinite(debitValue) && debitValue >= 0;
        const creditIsValid = Number.isFinite(creditValue) && creditValue >= 0;
        const lineDebit = debitIsValid ? debitValue : 0;
        const lineCredit = creditIsValid ? creditValue : 0;
        const hasDebit = lineDebit > 0;
        const hasCredit = lineCredit > 0;
        const hasAmount = debitText !== "" || creditText !== "";
        const hasAccount = Boolean(String(line.accountId ?? "").trim());
        const hasBothSides = hasDebit && hasCredit;

        debit += lineDebit;
        credit += lineCredit;

        if (
            !debitIsValid ||
            !creditIsValid ||
            (hasAmount && !hasAccount) ||
            hasBothSides
        ) {
            hasInvalidLine = true;
            return;
        }

        if (hasAccount && (hasDebit || hasCredit)) {
            validLineCount++;
        }
    });

    const diff = Math.abs(debit - credit);

    return {
        debit,
        credit,
        diff,
        validLineCount,
        hasInvalidLine,
        isBalanced:
            !hasInvalidLine && diff < 0.01 && debit > 0 && validLineCount >= 2,
    };
};
