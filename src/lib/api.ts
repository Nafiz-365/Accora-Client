import type {
    Account,
    AccountType,
    JournalEntry,
    JournalEntryPayload,
    MessageResponse,
    SeedDefaultsResponse,
} from "@/lib/types";

// All calls go through the BFF proxy route handler
// (src/app/api/backend/[...path]/route.ts) — same-origin, no CORS.
const API_BASE_URL = "/api/backend";

// API request helper
const apiRequest = async <T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<T> => {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string> | undefined),
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
        });

        const data = (await response.json()) as T & { error?: string };

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        return data;
    } catch (error) {
        if (error instanceof TypeError) {
            console.error("API network error:", error);
        }
        throw error;
    }
};

const getErrorMessage = (error: unknown): string =>
    error instanceof Error ? error.message : String(error);

// ==================== ACCOUNTS API ====================

export const accountsAPI = {
    getAll: async (): Promise<Account[]> => {
        return await apiRequest<Account[]>("/accounts");
    },

    create: async (
        code: string,
        name: string,
        type: AccountType,
    ): Promise<Account> => {
        return await apiRequest<Account>("/accounts", {
            method: "POST",
            body: JSON.stringify({ code, name, type }),
        });
    },

    update: async (
        id: number,
        code: string,
        name: string,
        type: AccountType,
    ): Promise<Account> => {
        return await apiRequest<Account>(`/accounts/${id}`, {
            method: "PUT",
            body: JSON.stringify({ code, name, type }),
        });
    },

    delete: async (id: number): Promise<MessageResponse> => {
        return await apiRequest<MessageResponse>(`/accounts/${id}`, {
            method: "DELETE",
        });
    },

    seedDefaults: async (): Promise<SeedDefaultsResponse> => {
        return await apiRequest<SeedDefaultsResponse>(
            "/accounts/seed-defaults",
            {
                method: "POST",
            },
        );
    },
};

// ==================== JOURNAL ENTRIES API ====================

export const journalEntriesAPI = {
    getAll: async (isAdjusting = false): Promise<JournalEntry[]> => {
        return await apiRequest<JournalEntry[]>(
            `/journal-entries?is_adjusting=${isAdjusting}`,
        );
    },

    create: async (entry: JournalEntryPayload): Promise<JournalEntry> => {
        return await apiRequest<JournalEntry>("/journal-entries", {
            method: "POST",
            body: JSON.stringify(entry),
        });
    },

    update: async (
        id: number,
        entry: JournalEntryPayload,
    ): Promise<JournalEntry> => {
        return await apiRequest<JournalEntry>(`/journal-entries/${id}`, {
            method: "PUT",
            body: JSON.stringify(entry),
        });
    },

    delete: async (id: number): Promise<MessageResponse> => {
        return await apiRequest<MessageResponse>(`/journal-entries/${id}`, {
            method: "DELETE",
        });
    },
};

export { getErrorMessage };
