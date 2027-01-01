"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  accountsAPI,
  getErrorMessage,
  journalEntriesAPI,
} from "@/lib/api";
import { calculateJournalEntryTotals } from "@/lib/journal-entry-totals";
import { TAB_HREFS } from "@/lib/routes";
import type {
  Account,
  AlertType,
  EditingEntry,
  EntryDraft,
  JournalEntry,
  JournalEntryPayload,
  NewAccountDraft,
  TrialBalanceRow,
} from "@/lib/types";

interface LedgerContextValue {
  // Data
  accounts: Account[];
  journalEntries: JournalEntry[];
  adjustingEntries: JournalEntry[];
  balances: Record<number, number>;
  getTotalAssets: () => number;
  getTotalLiabilities: () => number;
  getTotalEquity: () => number;
  incomeStatement: { revenue: number; expenses: number; netIncome: number };
  trialBalanceData: {
    data: TrialBalanceRow[];
    totalDebits: number;
    totalCredits: number;
  };
  // Journal entry form state
  newEntry: EntryDraft;
  setNewEntry: Dispatch<SetStateAction<EntryDraft>>;
  showJournalForm: boolean;
  setShowJournalForm: (show: boolean) => void;
  showAdjustingForm: boolean;
  setShowAdjustingForm: (show: boolean) => void;
  editingEntry: EditingEntry | null;
  isSavingEntry: boolean;
  saveJournalEntry: () => void;
  saveAdjustingEntry: () => void;
  resetForm: () => void;
  startNewEntry: () => void;
  editEntry: (entry: JournalEntry, isAdjusting: boolean) => void;
  deleteEntry: (id: number, isAdjusting: boolean) => Promise<void>;
  // Account form state
  newAccount: NewAccountDraft;
  setNewAccount: Dispatch<SetStateAction<NewAccountDraft>>;
  addNewAccount: (e: FormEvent) => Promise<void>;
  // Misc
  showAlert: (type: AlertType, message: string) => void;
  loadUserData: () => Promise<void>;
  clearUserData: () => Promise<void>;
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

const createEmptyEntry = (): EntryDraft => ({
  date: new Date().toISOString().split("T")[0],
  description: "",
  lines: [
    { accountId: "", debit: "", credit: "", entryType: "debit" },
    { accountId: "", debit: "", credit: "", entryType: "credit" },
  ],
});

const APP_ROUTE_PREFIXES = Object.values(TAB_HREFS);

export const LedgerProvider = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isAppRoute = APP_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const { user, setUser, logout, isLoading: isAuthLoading } = useAuth();
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [adjustingEntries, setAdjustingEntries] = useState<JournalEntry[]>([]);
  const [showJournalForm, setShowJournalFormState] = useState(false);
  const [showAdjustingForm, setShowAdjustingFormState] = useState(false);
  const [editingEntry, setEditingEntry] = useState<EditingEntry | null>(null);
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [newEntry, setNewEntry] = useState<EntryDraft>(createEmptyEntry);
  const [newAccount, setNewAccount] = useState<NewAccountDraft>({
    code: "",
    name: "",
    type: "asset",
  });

  const showAlert = useCallback((type: AlertType, message: string) => {
    if (type === "error") {
      toast.error(message);
    } else {
      toast.success(message);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    setUser(null);
    try {
      await logout();
    } catch (error) {
      console.error("Error signing out:", error);
    }
    setAccounts([]);
    setJournalEntries([]);
    setAdjustingEntries([]);
    setNewEntry(createEmptyEntry());
    setNewAccount({ code: "", name: "", type: "asset" });
    setEditingEntry(null);
    setShowJournalFormState(false);
    setShowAdjustingFormState(false);
  }, [logout, setUser]);

  const clearUserData = useCallback(async () => {
    await handleLogout();
  }, [handleLogout]);

  const loadUserData = useCallback(async () => {
    try {
      let accountsData = await accountsAPI.getAll();

      try {
        const seedResult = await accountsAPI.seedDefaults();
        if (seedResult.seeded > 0) {
          accountsData = await accountsAPI.getAll();
        }
      } catch (error) {
        console.error("Error seeding default accounts:", error);
      }

      setAccounts(
        accountsData.map((acc) => ({
          ...acc,
          balance: acc.balance || 0,
        })),
      );

      const [journalData, adjustingData] = await Promise.all([
        journalEntriesAPI.getAll(false),
        journalEntriesAPI.getAll(true),
      ]);
      setJournalEntries(journalData);
      setAdjustingEntries(adjustingData);
    } catch (error) {
      console.error("Error loading user data:", error);
      const message = getErrorMessage(error);
      const normalizedMessage = message.toLowerCase();
      if (
        normalizedMessage.includes("token") ||
        normalizedMessage.includes("unauthorized") ||
        message.includes("401") ||
        message.includes("403")
      ) {
        await handleLogout();
      } else {
        showAlert("error", `Failed to load ledger data: ${message}`);
      }
    }
  }, [handleLogout, showAlert]);

  // Load ledger data on authenticated app routes after Better Auth restores the session.
  useEffect(() => {
    if (isAuthLoading || !user || !isAppRoute) return;
    const restore = async () => {
      await loadUserData();
    };
    void restore();
  }, [isAppRoute, isAuthLoading, loadUserData, user]);

  const setShowJournalForm = useCallback((show: boolean) => {
    setShowJournalFormState(show);
  }, []);

  const setShowAdjustingForm = useCallback((show: boolean) => {
    setShowAdjustingFormState(show);
  }, []);

  const resetForm = useCallback(() => {
    setNewEntry(createEmptyEntry());
    setEditingEntry(null);
    setShowJournalFormState(false);
    setShowAdjustingFormState(false);
  }, []);

  const startNewEntry = useCallback(() => {
    setNewEntry(createEmptyEntry());
    setEditingEntry(null);
    setShowJournalFormState(true);
    setShowAdjustingFormState(false);
  }, []);

  const validateEntry = (entry: EntryDraft): boolean => {
    if (!entry.description.trim() || !entry.date || Number.isNaN(Date.parse(entry.date))) {
      return false;
    }

    return calculateJournalEntryTotals(entry.lines).isBalanced;
  };

  const saveEntryHandler = async (isAdjusting: boolean): Promise<void> => {
    if (isSavingEntry) return;
    const setEntries = isAdjusting ? setAdjustingEntries : setJournalEntries;

    if (!validateEntry(newEntry)) {
      showAlert(
        "error",
        "Please ensure debits equal credits, at least 2 valid lines are populated, and date/description are filled.",
      );
      return;
    }

    setIsSavingEntry(true);
    try {
      const entryData: JournalEntryPayload = {
        date: newEntry.date,
        description: newEntry.description,
        isAdjusting,
        lines: newEntry.lines
          .filter(
            (line) =>
              line.accountId &&
              (Number(line.debit) > 0 || Number(line.credit) > 0),
          )
          .map((line) => ({
            accountId: parseInt(line.accountId, 10),
            debit: Number(line.debit) || 0,
            credit: Number(line.credit) || 0,
          })),
      };

      if (editingEntry) {
        const updated = await journalEntriesAPI.update(
          editingEntry.id,
          entryData,
        );
        setEntries((prev) =>
          prev.map((e) => (e.id === editingEntry.id ? updated : e)),
        );
        showAlert("success", "Entry updated successfully.");
      } else {
        const created = await journalEntriesAPI.create(entryData);
        setEntries((prev) => [...prev, created]);
        showAlert("success", "Entry saved successfully.");
      }

      resetForm();
    } catch (error) {
      console.error("Error saving entry:", error);
      showAlert("error", `Error saving entry: ${getErrorMessage(error)}`);
    } finally {
      setIsSavingEntry(false);
    }
  };

  const saveJournalEntry = () => void saveEntryHandler(false);
  const saveAdjustingEntry = () => void saveEntryHandler(true);

  const editEntry = (entry: JournalEntry, isAdjusting: boolean) => {
    setNewEntry({
      date: entry.date,
      description: entry.description,
      lines: entry.lines.map((line) => {
        const account = accounts.find(
          (acc) => acc.id.toString() === line.accountId.toString(),
        );
        return {
          id: line.id,
          accountId: String(line.accountId),
          debit: String(line.debit),
          credit: String(line.credit),
          accountName: line.accountName || account?.name || "",
          entryType:
            parseFloat(String(line.debit)) > 0
              ? ("debit" as const)
              : ("credit" as const),
        };
      }),
    });

    setEditingEntry({ id: entry.id, isAdjusting });

    // The caller is already on the matching route (/journal or
    // /journal/adjusting), so only the form needs opening (the source also
    // switched tabs here).
    if (isAdjusting) {
      setShowAdjustingFormState(true);
      setShowJournalFormState(false);
    } else {
      setShowJournalFormState(true);
      setShowAdjustingFormState(false);
    }
  };

  const deleteEntry = async (
    id: number,
    isAdjusting: boolean,
  ): Promise<void> => {
    const setEntries = isAdjusting ? setAdjustingEntries : setJournalEntries;

    try {
      await journalEntriesAPI.delete(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));

      if (editingEntry && editingEntry.id === id) {
        resetForm();
      }
      showAlert("success", "Entry deleted.");
    } catch (error) {
      console.error("Error deleting entry:", error);
      showAlert("error", `Error deleting entry: ${getErrorMessage(error)}`);
    }
  };

  const addNewAccount = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!newAccount.code || !newAccount.name) return;

    try {
      const created = await accountsAPI.create(
        newAccount.code,
        newAccount.name,
        newAccount.type,
      );
      setAccounts((prev) => [
        ...prev,
        { ...created, balance: created.balance || 0 },
      ]);
      setNewAccount({ code: "", name: "", type: "asset" });
      showAlert("success", "Account added to Chart of Accounts.");
    } catch (error) {
      console.error("Error creating account:", error);
      showAlert("error", `Error creating account: ${getErrorMessage(error)}`);
    }
  };

  const {
    balances,
    getTotalAssets,
    getTotalLiabilities,
    getTotalEquity,
    incomeStatement,
    trialBalanceData,
  } = useMemo(() => {
    const calculateBalances = (): Record<number, number> => {
      const balMap: Record<number, number> = {};
      const accountById = new Map(accounts.map((account) => [account.id, account]));
      accounts.forEach((acc) => {
        balMap[acc.id] = 0;
      });
      [...journalEntries, ...adjustingEntries].forEach((entry) => {
        entry.lines.forEach((line) => {
          const account = accountById.get(
            parseInt(String(line.accountId), 10),
          );
          if (!account) return;
          const debit = parseFloat(String(line.debit)) || 0;
          const credit = parseFloat(String(line.credit)) || 0;
          if (account.type === "asset" || account.type === "expense") {
            balMap[account.id] += debit - credit;
          } else {
            balMap[account.id] += credit - debit;
          }
        });
      });
      return balMap;
    };

    const currentBalances = calculateBalances();

    const calcTotalAssets = () =>
      accounts
        .filter((acc) => acc.type === "asset")
        .reduce((sum, acc) => sum + (currentBalances[acc.id] || 0), 0);
    const calcTotalLiabilities = () =>
      accounts
        .filter((acc) => acc.type === "liability")
        .reduce((sum, acc) => sum + (currentBalances[acc.id] || 0), 0);

    const calcIncomeStatement = () => {
      let totalRevenue = 0;
      let totalExpenses = 0;
      accounts.forEach((account) => {
        const balance = currentBalances[account.id] || 0;
        if (account.type === "revenue") totalRevenue += balance;
        else if (account.type === "expense") totalExpenses += balance;
      });
      return {
        revenue: totalRevenue,
        expenses: totalExpenses,
        netIncome: totalRevenue - totalExpenses,
      };
    };
    const currentIncomeStatement = calcIncomeStatement();

    const calcTotalEquity = () => {
      const equityAccounts = accounts
        .filter((acc) => acc.type === "equity")
        .reduce((sum, acc) => sum + (currentBalances[acc.id] || 0), 0);
      return equityAccounts + (currentIncomeStatement.netIncome || 0);
    };

    const calcTrialBalance = () => {
      let totalDebits = 0;
      let totalCredits = 0;
      const rows: TrialBalanceRow[] = [];
      const allEntries = [...journalEntries, ...adjustingEntries];
      const accountsWithActivity = new Set(
        allEntries.flatMap((entry) =>
          entry.lines.map((line) => parseInt(String(line.accountId), 10)),
        ),
      );

      accounts.forEach((account) => {
        const balance = currentBalances[account.id] || 0;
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
          rows.push({
            account,
            debit: debitBalance,
            credit: creditBalance,
          });
          totalDebits += debitBalance;
          totalCredits += creditBalance;
        }
      });
      return { data: rows, totalDebits, totalCredits };
    };

    return {
      balances: currentBalances,
      getTotalAssets: calcTotalAssets,
      getTotalLiabilities: calcTotalLiabilities,
      getTotalEquity: calcTotalEquity,
      incomeStatement: currentIncomeStatement,
      trialBalanceData: calcTrialBalance(),
    };
  }, [accounts, journalEntries, adjustingEntries]);

  const value: LedgerContextValue = {
    accounts,
    journalEntries,
    adjustingEntries,
    balances,
    getTotalAssets,
    getTotalLiabilities,
    getTotalEquity,
    incomeStatement,
    trialBalanceData,
    newEntry,
    setNewEntry,
    showJournalForm,
    setShowJournalForm,
    showAdjustingForm,
    setShowAdjustingForm,
    editingEntry,
    isSavingEntry,
    saveJournalEntry,
    saveAdjustingEntry,
    resetForm,
    startNewEntry,
    editEntry,
    deleteEntry,
    newAccount,
    setNewAccount,
    addNewAccount,
    showAlert,
    loadUserData,
    clearUserData,
  };

  return (
    <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>
  );
};

export const useLedger = (): LedgerContextValue => {
  const ctx = useContext(LedgerContext);
  if (!ctx) {
    throw new Error("useLedger must be used within a LedgerProvider");
  }
  return ctx;
};
