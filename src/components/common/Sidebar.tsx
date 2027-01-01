import type { ReactNode } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    FolderTree,
    FileSpreadsheet,
    BookOpen,
    Scale,
    Receipt,
    Landmark,
    SlidersHorizontal,
    type LucideIcon,
} from "lucide-react";
import {
    Sidebar as UISidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from "@/components/ui/sidebar";
import type { TabId } from "@/lib/types";
import { PUBLIC_HREFS, TAB_HREFS } from "@/lib/routes";

interface NavItem {
    id: TabId;
    label: string;
    icon: LucideIcon;
}

interface NavGroup {
    label: string;
    items: NavItem[];
}

const navGroups: NavGroup[] = [
    {
        label: "Overview",
        items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
        label: "Bookkeeping",
        items: [
            { id: "accounting", label: "Chart of Accounts", icon: FolderTree },
            { id: "journal", label: "Journal Entries", icon: FileSpreadsheet },
            {
                id: "adjusting",
                label: "Adjusting Entries",
                icon: SlidersHorizontal,
            },
        ],
    },
    {
        label: "Reports",
        items: [
            { id: "ledger", label: "General Ledger", icon: BookOpen },
            { id: "trial", label: "Trial Balance", icon: Scale },
            { id: "income", label: "Income Statement", icon: Receipt },
            { id: "balance", label: "Balance Sheet", icon: Landmark },
        ],
    },
];

export const BrandMark = ({
    className = "w-6 h-6",
}: {
    className?: string;
}) => (
    <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={className}
    >
        <rect
            width="32"
            height="32"
            rx="7"
            className="fill-slate-900 dark:fill-slate-100"
        />
        <path
            d="M9 9.5h14M9 15.5h9M9 21.5h14"
            className="stroke-white dark:stroke-slate-900"
            strokeWidth="2.2"
            strokeLinecap="round"
        />
        <circle
            cx="21.5"
            cy="15.5"
            r="2.2"
            className="fill-teal-400 dark:fill-teal-600"
        />
    </svg>
);

/**
 * Primary navigation, built on the shadcn sidebar primitive (Base UI):
 * persistent collapse-to-icons on desktop (with hover tooltips), a Sheet
 * drawer on mobile (SidebarTrigger in the navbar), Ctrl+B toggle, and the
 * edge rail. Active item derives from the pathname via `activeTab`.
 */
const Sidebar = ({ activeTab }: { activeTab: TabId }): ReactNode => {
    const { isMobile, setOpenMobile } = useSidebar();

    return (
        <UISidebar collapsible="icon" mobileSide="right">
            <SidebarHeader>
                <Link
                    href={PUBLIC_HREFS.home}
                    aria-label="Accora home"
                    className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                >
                    <BrandMark className="size-6 shrink-0" />
                    <span className="truncate font-display text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 group-data-[collapsible=icon]:hidden">
                        Accora
                    </span>
                </Link>
            </SidebarHeader>

            <SidebarContent className="gap-3">
                {navGroups.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                            {group.label}
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = activeTab === item.id;
                                    return (
                                        <SidebarMenuItem key={item.id}>
                                            <SidebarMenuButton
                                                render={
                                                    <Link
                                                        href={
                                                            TAB_HREFS[item.id]
                                                        }
                                                    />
                                                }
                                                isActive={isActive}
                                                aria-current={
                                                    isActive
                                                        ? "page"
                                                        : undefined
                                                }
                                                tooltip={item.label}
                                                onClick={() => {
                                                    if (isMobile) {
                                                        setOpenMobile(false);
                                                    }
                                                }}
                                            >
                                                <Icon />
                                                <span>{item.label}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarRail />
        </UISidebar>
    );
};

export default Sidebar;
