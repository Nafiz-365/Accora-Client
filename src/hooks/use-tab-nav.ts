"use client";

import { useRouter } from "next/navigation";
import { TAB_HREFS } from "@/lib/routes";
import type { TabId } from "@/lib/types";

/** Programmatic tab navigation (client-side push to the tab's route). */
export const useTabNav = () => {
    const router = useRouter();
    return (tab: TabId) => {
        router.push(TAB_HREFS[tab]);
    };
};
