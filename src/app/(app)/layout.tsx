import type { ReactNode } from "react";
import AppLayout from "@/components/common/AppLayout";

/**
 * Shared shell for every authenticated route (sidebar + header/navbar + footer).
 * Being a route-group layout makes the shell structural — no page can render
 * without it, and pages stay thin (view wiring only).
 */
export default function AppRouteLayout({
    children,
}: Readonly<{ children: ReactNode }>) {
    return <AppLayout>{children}</AppLayout>;
}
