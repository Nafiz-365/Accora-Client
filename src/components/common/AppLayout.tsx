"use client";

import { type ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import CompanyHeader from "./CompanyHeader";
import Footer from "./Footer";
import { useAuth } from "@/context/AuthContext";
import { useLedger } from "@/context/LedgerContext";
import { useTheme } from "@/hooks/use-theme";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AUTH_HREFS, TAB_HREFS, tabFromPathname } from "@/lib/routes";
import type { TabId } from "@/lib/types";

/**
 * App shell (Salonique's CustomerLayout pattern) built on the shadcn
 * sidebar: SidebarProvider owns collapse/mobile state, Sidebar is the nav,
 * SidebarInset is the page area (navbar + content + footer). Navigation is
 * real routing — activeTab is derived from the pathname and tab ids are
 * pushed as URLs. Providers live in the root layout (AppProviders), so pages
 * can use useLedger()/useAuth() directly.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();
    const { user, setUser } = useAuth();
    const ledger = useLedger();

    const activeTab = tabFromPathname(pathname);

    const navigate = (tab: TabId) => {
        router.push(TAB_HREFS[tab]);
    };

    return (
        <SidebarProvider>
            <Sidebar activeTab={activeTab} />

            <SidebarInset className="min-h-svh min-w-0 bg-[#F8FAFC] font-sans text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
                <CompanyHeader
                    theme={theme}
                    onToggleTheme={toggleTheme}
                    user={user}
                    onUpdateUser={setUser}
                    onLogout={() => {
                        void ledger
                            .clearUserData()
                            .then(() => router.replace(AUTH_HREFS.signIn));
                    }}
                    activeTab={activeTab}
                    onNavigate={navigate}
                    onNewJournalEntry={() => {
                        ledger.startNewEntry();
                        navigate("journal");
                    }}
                    accounts={ledger.accounts}
                    onNotify={ledger.showAlert}
                />

                <div className="mx-auto w-full max-w-360 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    <AnimatePresence mode="wait" initial={false}>
                        <m.div
                            key={pathname}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                            {children}
                        </m.div>
                    </AnimatePresence>
                </div>

                <Footer />
            </SidebarInset>
        </SidebarProvider>
    );
}
