// Shared domain types for the Accora accounting app.
// Ported from the original Vite app's API contract (backend/server.js).

import type { Dispatch, FormEvent, SetStateAction } from "react";

// ==================== DOMAIN ====================

export type AccountType =
    | "asset"
    | "liability"
    | "equity"
    | "revenue"
    | "expense";

export type TabId =
    | "dashboard"
    | "accounting"
    | "journal"
    | "adjusting"
    | "ledger"
    | "trial"
    | "income"
    | "balance";

export type Theme = "light" | "dark";

export type AlertType = "success" | "error";

export interface AlertState {
    type: AlertType;
    message: string;
}

export interface User {
    id?: number;
    name: string;
    email: string;
    role?: string;
    phone?: string;
}

export interface Account {
    id: number;
    user_id?: number;
    code: string;
    name: string;
    type: AccountType;
    balance?: number;
    created_at?: string;
}

export interface JournalEntryLine {
    id?: number;
    accountId: string | number;
    accountName?: string;
    debit: string | number;
    credit: string | number;
}

export interface JournalEntry {
    id: number;
    date: string;
    description: string;
    isAdjusting: boolean;
    lines: JournalEntryLine[];
    createdAt?: string;
}

export interface JournalEntryLinePayload {
    accountId: number;
    debit: number;
    credit: number;
}

export interface JournalEntryPayload {
    date: string;
    description: string;
    isAdjusting: boolean;
    lines: JournalEntryLinePayload[];
}

/** Mutable line state used by the journal entry form (all values are strings). */
export interface EntryLineDraft {
    id?: number;
    accountId: string;
    debit: string;
    credit: string;
    accountName?: string;
    entryType?: "debit" | "credit";
}

/** Mutable journal entry draft used by the entry form. */
export interface EntryDraft {
    date: string;
    description: string;
    lines: EntryLineDraft[];
}

export interface NewAccountDraft {
    code: string;
    name: string;
    type: AccountType;
}

export interface EditingEntry {
    id: number;
    isAdjusting: boolean;
}

export interface TrialBalanceRow {
    account: Account;
    debit: number;
    credit: number;
}

export interface TrialBalanceData {
    data: TrialBalanceRow[];
    totalDebits: number;
    totalCredits: number;
}

export interface IncomeStatementData {
    revenue: number;
    expenses: number;
    netIncome: number;
}

/** Persisted user preferences (localStorage key: "userSettings"). */
export interface UserPreferences {
    notifications: boolean;
    darkMode: boolean;
    autoSave: boolean;
    currency: string;
}

export interface CurrencyInfo {
    code: string;
    name: string;
    symbol: string;
    country: string;
    flag: string;
    timezone: string;
    locale: string;
    rate: number;
}

// ==================== API RESPONSES ====================

export interface SeedDefaultsResponse {
    seeded: number;
    message?: string;
}

export interface MessageResponse {
    message: string;
}

// ==================== COMPONENT PROP CONTRACTS ====================
// These pin the cross-file boundaries so independently converted files agree.

export interface AuthPageProps {
    onAuthenticated: () => void;
    theme: Theme;
    toggleTheme: () => void;
    initialView?: "login" | "signup";
}

export interface DashboardProps {
    getTotalAssets: () => number;
    getTotalLiabilities: () => number;
    getTotalEquity: () => number;
    incomeStatement: IncomeStatementData;
    journalEntries: JournalEntry[];
    adjustingEntries: JournalEntry[];
    accounts: Account[];
    onNavigate: (tab: TabId) => void;
    onNewJournalEntry: () => void;
}

export interface AccountingProps {
    accounts: Account[];
    balances: Record<number, number>;
    newAccount: NewAccountDraft;
    setNewAccount: Dispatch<SetStateAction<NewAccountDraft>>;
    addNewAccount: (e: FormEvent) => void;
}

export interface JournalProps {
    isAdjusting: boolean;
    entries: JournalEntry[];
    showForm: boolean;
    setShowForm: (show: boolean) => void;
    newEntry: EntryDraft;
    setNewEntry: Dispatch<SetStateAction<EntryDraft>>;
    accounts: Account[];
    saveJournalEntry: () => void;
    saveAdjustingEntry: () => void;
    resetForm: () => void;
    editEntry: (entry: JournalEntry, isAdjusting: boolean) => void;
    deleteEntry: (id: number, isAdjusting: boolean) => Promise<void>;
    editingEntry: EditingEntry | null;
    isSaving?: boolean;
}

export interface GeneralLedgerProps {
    accounts: Account[];
    journalEntries: JournalEntry[];
    adjustingEntries: JournalEntry[];
    balances: Record<number, number>;
}

export interface TrialBalanceProps {
    trialBalanceData: TrialBalanceData;
}

export interface IncomeStatementProps {
    accounts: Account[];
    balances: Record<number, number>;
    incomeStatement: IncomeStatementData;
}

export interface BalanceSheetProps {
    accounts: Account[];
    balances: Record<number, number>;
    getTotalAssets: () => number;
    getTotalLiabilities: () => number;
    getTotalEquity: () => number;
    incomeStatement: IncomeStatementData;
}

export interface CompanyHeaderProps {
    theme: Theme;
    onToggleTheme: () => void;
    user: User | null;
    onUpdateUser: (user: User) => void;
    onLogout: () => void;
    activeTab: TabId;
    onNavigate: (tab: TabId) => void;
    onNewJournalEntry: () => void;
    accounts: Account[];
    onNotify: (type: AlertType, message: string) => void;
}

export interface UserProfileProps {
    user: User | null;
    onClose: () => void;
    onUpdate: (user: User) => void;
}

export interface UserSettingsModalProps {
    theme: Theme;
    onClose: () => void;
    onUpdate: (settings: UserPreferences) => void;
}
