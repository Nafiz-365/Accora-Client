import type {
    Account,
    AccountType,
    IncomeStatementData,
    JournalEntry,
    TrialBalanceData,
    TrialBalanceRow,
} from "@/lib/types";

export const TYPE_TEXT_STYLES: Record<AccountType, string> = {
    asset: "text-sky-700 dark:text-sky-400",
    liability: "text-amber-700 dark:text-amber-400",
    equity: "text-indigo-700 dark:text-indigo-400",
    revenue: "text-emerald-700 dark:text-emerald-400",
    expense: "text-rose-700 dark:text-rose-400",
};

export const parseAccountId = (value: string | number): number =>
    parseInt(String(value), 10);

export const parseAmount = (value: string | number): number =>
    parseFloat(String(value)) || 0;

export const calculateBalances = (
    accounts: readonly Account[],
    entries: readonly JournalEntry[],
): Record<number, number> => {
    const balances: Record<number, number> = {};
    const accountById = new Map(
        accounts.map((account) => [account.id, account]),
    );

    accounts.forEach((acc) => {
        balances[acc.id] = 0;
    });

    entries.forEach((entry) => {
        entry.lines.forEach((line) => {
            const account = accountById.get(parseAccountId(line.accountId));
            if (!account) return;
            const debit = parseAmount(line.debit);
            const credit = parseAmount(line.credit);
            if (account.type === "asset" || account.type === "expense") {
                balances[account.id] += debit - credit;
            } else {
                balances[account.id] += credit - debit;
            }
        });
    });

    return balances;
};

export const calculateIncomeStatement = (
    accounts: readonly Account[],
    balances: Readonly<Record<number, number>>,
): IncomeStatementData => {
    let revenue = 0;
    let expenses = 0;

    accounts.forEach((account) => {
        const balance = balances[account.id] || 0;
        if (account.type === "revenue") revenue += balance;
        else if (account.type === "expense") expenses += balance;
    });

    return {
        revenue,
        expenses,
        netIncome: revenue - expenses,
    };
};

export const calculateAccountTypeTotal = (
    accounts: readonly Account[],
    balances: Readonly<Record<number, number>>,
    type: AccountType,
): number =>
    accounts
        .filter((acc) => acc.type === type)
        .reduce((sum, acc) => sum + (balances[acc.id] || 0), 0);

export const calculateTotalEquity = (
    accounts: readonly Account[],
    balances: Readonly<Record<number, number>>,
    incomeStatement: IncomeStatementData,
): number =>
    calculateAccountTypeTotal(accounts, balances, "equity") +
    (incomeStatement.netIncome || 0);

export const calculateTrialBalance = (
    accounts: readonly Account[],
    entries: readonly JournalEntry[],
    balances: Readonly<Record<number, number>>,
): TrialBalanceData => {
    let totalDebits = 0;
    let totalCredits = 0;
    const rows: TrialBalanceRow[] = [];

    const accountsWithActivity = new Set(
        entries.flatMap((entry) =>
            entry.lines.map((line) => parseAccountId(line.accountId)),
        ),
    );

    accounts.forEach((account) => {
        const balance = balances[account.id] || 0;
        let debitBalance = 0;
        let creditBalance = 0;
        const hasActivity = accountsWithActivity.has(account.id);
        const hasNonZeroBalance = Math.abs(balance) > 0.01;

        if (!hasActivity && !hasNonZeroBalance) return;

        if (balance > 0) {
            if (account.type === "asset" || account.type === "expense")
                debitBalance = balance;
            else creditBalance = balance;
        } else if (balance < 0) {
            if (account.type === "asset" || account.type === "expense")
                creditBalance = Math.abs(balance);
            else debitBalance = Math.abs(balance);
        }

        if (debitBalance !== 0 || creditBalance !== 0 || hasActivity) {
            rows.push({ account, debit: debitBalance, credit: creditBalance });
            totalDebits += debitBalance;
            totalCredits += creditBalance;
        }
    });

    return { data: rows, totalDebits, totalCredits };
};
