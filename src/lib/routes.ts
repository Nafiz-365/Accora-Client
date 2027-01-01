import type { TabId } from "@/lib/types";

export const AUTH_HREFS = {
    signIn: "/sign-in",
    signUp: "/sign-up",
} as const;

export const PUBLIC_HREFS = {
    home: "/",
} as const;

/** Canonical URL for each app tab (state-based nav replaced by real routes). */
export const TAB_HREFS: Record<TabId, string> = {
    dashboard: "/dashboard",
    accounting: "/accounting",
    journal: "/journal",
    adjusting: "/journal/adjusting",
    ledger: "/reports/ledger",
    trial: "/reports/trial-balance",
    income: "/reports/income-statement",
    balance: "/reports/balance-sheet",
};

/** Derive the active tab from a pathname (unknown paths fall back to dashboard). */
export const tabFromPathname = (pathname: string): TabId => {
    const match = (Object.keys(TAB_HREFS) as TabId[]).find(
        (tab) => TAB_HREFS[tab] === pathname,
    );
    return match ?? "dashboard";
};
