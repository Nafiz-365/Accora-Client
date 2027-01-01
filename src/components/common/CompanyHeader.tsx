import { useState, useEffect, useRef, useMemo, type ReactNode } from "react";
import Link from "next/link";
import {
    User,
    Settings,
    LogOut,
    Sun,
    Moon,
    Search,
    Plus,
    LayoutDashboard,
    FolderTree,
    FileSpreadsheet,
    SlidersHorizontal,
    BookOpen,
    Scale,
    Receipt,
    Landmark,
    type LucideIcon,
} from "lucide-react";
import UserProfile from "../settings/UserProfile";
import UserSettings from "../settings/UserSettings";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandShortcut,
} from "@/components/ui/command";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type {
    Account,
    CompanyHeaderProps,
    TabId,
    UserPreferences,
    UserProfileProps,
} from "@/lib/types";
import { PUBLIC_HREFS } from "@/lib/routes";

interface NavCommand {
    id: TabId;
    label: string;
    group: string;
    icon: LucideIcon;
}

const NAV_COMMANDS: NavCommand[] = [
    {
        id: "dashboard",
        label: "Dashboard",
        group: "Pages",
        icon: LayoutDashboard,
    },
    {
        id: "accounting",
        label: "Chart of Accounts",
        group: "Pages",
        icon: FolderTree,
    },
    {
        id: "journal",
        label: "Journal Entries",
        group: "Pages",
        icon: FileSpreadsheet,
    },
    {
        id: "adjusting",
        label: "Adjusting Entries",
        group: "Pages",
        icon: SlidersHorizontal,
    },
    { id: "ledger", label: "General Ledger", group: "Pages", icon: BookOpen },
    { id: "trial", label: "Trial Balance", group: "Pages", icon: Scale },
    { id: "income", label: "Income Statement", group: "Pages", icon: Receipt },
    { id: "balance", label: "Balance Sheet", group: "Pages", icon: Landmark },
];

const TAB_LABELS: Record<string, string> = Object.fromEntries(
    NAV_COMMANDS.map((item): [TabId, string] => [item.id, item.label]),
);

const TAB_ICONS: Record<string, LucideIcon> = Object.fromEntries(
    NAV_COMMANDS.map((item): [TabId, LucideIcon] => [item.id, item.icon]),
);

const CompanyHeader = ({
    theme,
    onToggleTheme,
    user,
    onUpdateUser,
    onLogout,
    activeTab,
    onNavigate,
    onNewJournalEntry,
    accounts = [],
    onNotify,
}: CompanyHeaderProps): ReactNode => {
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [showCommandModal, setShowCommandModal] = useState(false);
    const [commandQuery, setCommandQuery] = useState("");
    const commandInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === "k"
            ) {
                event.preventDefault();
                setShowCommandModal((prev) => !prev);
            } else if (event.key === "Escape") {
                setShowCommandModal(false);
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (showCommandModal) {
            setTimeout(() => commandInputRef.current?.focus(), 10);
        }
    }, [showCommandModal]);

    const closeCommandModal = (): void => {
        setShowCommandModal(false);
        setCommandQuery("");
    };

    const handleProfileUpdate: UserProfileProps["onUpdate"] = (updatedUser) => {
        if (onUpdateUser) {
            onUpdateUser(updatedUser);
        }
        if (onNotify) {
            onNotify("success", "Profile updated.");
        }
    };

    // Local type note: UserPreferences marks every field required, but this
    // handler guards each field with `!== undefined` (the source receives
    // partial settings objects), so the parameter is typed Partial<>.
    const handleSettingsUpdate = (
        updatedSettings: Partial<UserPreferences>,
    ): void => {
        localStorage.setItem("userSettings", JSON.stringify(updatedSettings));
        if (
            updatedSettings.darkMode !== undefined &&
            updatedSettings.darkMode !== (theme === "dark") &&
            onToggleTheme
        ) {
            onToggleTheme();
        }
        if (updatedSettings.autoSave !== undefined) {
            localStorage.setItem(
                "autoSave",
                updatedSettings.autoSave.toString(),
            );
        }
        if (onNotify) {
            onNotify("success", "Preferences saved.");
        }
        setShowSettingsModal(false);
    };

    const commandResults = useMemo((): {
        pages: NavCommand[];
        matchingAccounts: Account[];
    } => {
        const q = commandQuery.trim().toLowerCase();
        const pages = NAV_COMMANDS.filter(
            (item) => !q || item.label.toLowerCase().includes(q),
        );
        const matchingAccounts = q
            ? accounts
                  .filter(
                      (acc) =>
                          acc.name?.toLowerCase().includes(q) ||
                          String(acc.code || "")
                              .toLowerCase()
                              .includes(q),
                  )
                  .slice(0, 6)
            : [];
        return { pages, matchingAccounts };
    }, [commandQuery, accounts]);

    const sectionTitle = TAB_LABELS[activeTab] || "Overview";
    const SectionIcon = TAB_ICONS[activeTab] || LayoutDashboard;

    return (
        <>
            <header className="h-14 shrink-0 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC]/85 dark:bg-[#0B0F17]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4 sticky top-0 z-30">
                <div className="flex items-center gap-3 min-w-0">
                    <SidebarTrigger />
                    <nav
                        aria-label="Breadcrumb"
                        className="flex items-center gap-2 text-sm min-w-0"
                    >
                        <Link
                            href={PUBLIC_HREFS.home}
                            className="hidden sm:inline text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300 transition-colors whitespace-nowrap"
                        >
                            Accora
                        </Link>
                        <span
                            className="hidden sm:inline text-slate-300 dark:text-slate-700"
                            aria-hidden="true"
                        >
                            /
                        </span>
                        <span className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100 min-w-0">
                            <SectionIcon
                                size={15}
                                strokeWidth={2}
                                className="shrink-0 text-teal-600 dark:text-teal-400"
                                aria-hidden="true"
                            />
                            <span className="truncate">{sectionTitle}</span>
                        </span>
                    </nav>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowCommandModal(true)}
                        className="hidden w-52 justify-between text-xs text-muted-foreground sm:flex lg:w-64"
                    >
                        <span className="flex items-center gap-2 min-w-0">
                            <Search size={13} className="shrink-0 opacity-70" />
                            <span className="truncate">Search ledger...</span>
                        </span>
                        <kbd className="shrink-0 pointer-events-none inline-flex h-5 items-center rounded border border-slate-200 bg-slate-100 px-1.5 font-mono text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                            ⌘K
                        </kbd>
                    </Button>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setShowCommandModal(true)}
                        title="Search"
                        aria-label="Open quick search"
                        className="sm:hidden"
                    >
                        <Search size={16} />
                    </Button>

                    <Separator
                        orientation="vertical"
                        className="mx-1.5 hidden h-5 bg-slate-200/80 dark:bg-slate-800/80 sm:block"
                    />

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={onToggleTheme}
                        title={
                            theme === "dark"
                                ? "Switch to light mode"
                                : "Switch to dark mode"
                        }
                        aria-label={
                            theme === "dark"
                                ? "Switch to light mode"
                                : "Switch to dark mode"
                        }
                        className="shrink-0"
                    >
                        {theme === "dark" ? (
                            <Sun size={15} className="text-amber-400" />
                        ) : (
                            <Moon size={15} />
                        )}
                    </Button>

                    <Separator
                        orientation="vertical"
                        className="mx-1.5 hidden h-5 bg-slate-200/80 dark:bg-slate-800/80 sm:block"
                    />

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            title={user?.name || "Account menu"}
                            aria-label="Account menu"
                            className="ml-0.5 inline-flex size-8 items-center justify-center rounded-full ring-2 ring-transparent transition-all hover:ring-slate-200 dark:hover:ring-slate-700 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none"
                        >
                            <Avatar className="size-8">
                                <AvatarFallback className="bg-slate-900 text-white dark:bg-teal-600 dark:text-white">
                                    {user?.name?.charAt(0)?.toUpperCase() ||
                                        "U"}
                                </AvatarFallback>
                            </Avatar>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <div className="flex flex-col gap-0.5 px-2 py-1.5">
                                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                    {user?.name || "Account User"}
                                </p>
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                    {user?.email || "No email set"}
                                </p>
                            </div>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => setShowProfileModal(true)}
                            >
                                <User size={15} className="text-slate-400" />
                                <span>Profile</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => setShowSettingsModal(true)}
                            >
                                <Settings
                                    size={15}
                                    className="text-slate-400"
                                />
                                <span>Settings</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                variant="destructive"
                                onClick={() => {
                                    if (onLogout) onLogout();
                                }}
                            >
                                <LogOut size={15} />
                                <span>{user ? "Sign Out" : "Sign In"}</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            <CommandDialog
                open={showCommandModal}
                onOpenChange={(open) => {
                    setShowCommandModal(open);
                    if (!open) setCommandQuery("");
                }}
                title="Search Accora"
                description="Search pages, accounts, or actions."
                className="sm:max-w-lg"
            >
                <Command shouldFilter={false}>
                    <CommandInput
                        ref={commandInputRef}
                        value={commandQuery}
                        onValueChange={setCommandQuery}
                        placeholder="Search pages, accounts, or actions..."
                    />
                    <CommandList>
                        {!commandQuery.trim() && onNewJournalEntry && (
                            <CommandGroup heading="Actions">
                                <CommandItem
                                    value="new journal entry"
                                    onSelect={() => {
                                        closeCommandModal();
                                        onNewJournalEntry();
                                    }}
                                >
                                    <Plus />
                                    New Journal Entry
                                    <CommandShortcut>Action</CommandShortcut>
                                </CommandItem>
                                <CommandItem
                                    value="currency preferences"
                                    onSelect={() => {
                                        closeCommandModal();
                                        setShowSettingsModal(true);
                                    }}
                                >
                                    <Settings />
                                    Currency &amp; Preferences
                                    <CommandShortcut>Settings</CommandShortcut>
                                </CommandItem>
                            </CommandGroup>
                        )}
                        {commandResults.pages.length > 0 && (
                            <CommandGroup heading="Views">
                                {commandResults.pages.map((page) => (
                                    <CommandItem
                                        key={page.id}
                                        value={page.label}
                                        onSelect={() => {
                                            onNavigate(page.id);
                                            closeCommandModal();
                                        }}
                                    >
                                        <span>{page.label}</span>
                                        <CommandShortcut>
                                            {activeTab === page.id
                                                ? "Current"
                                                : "Open"}
                                        </CommandShortcut>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                        {commandResults.matchingAccounts.length > 0 && (
                            <CommandGroup heading="Accounts">
                                {commandResults.matchingAccounts.map(
                                    (account) => (
                                        <CommandItem
                                            key={account.id}
                                            value={`${account.code} ${account.name}`}
                                            onSelect={() => {
                                                onNavigate("accounting");
                                                closeCommandModal();
                                            }}
                                        >
                                            <span className="truncate">
                                                {account.name}
                                            </span>
                                            <CommandShortcut>
                                                {account.code}
                                            </CommandShortcut>
                                        </CommandItem>
                                    ),
                                )}
                            </CommandGroup>
                        )}
                        {commandResults.pages.length === 0 &&
                            commandResults.matchingAccounts.length === 0 &&
                            (commandQuery.trim() || !onNewJournalEntry) && (
                                <CommandEmpty>
                                    No matching pages or accounts.
                                </CommandEmpty>
                            )}
                    </CommandList>
                </Command>
            </CommandDialog>

            {showProfileModal && (
                <UserProfile
                    user={user}
                    onClose={() => setShowProfileModal(false)}
                    onUpdate={handleProfileUpdate}
                />
            )}

            {showSettingsModal && (
                <UserSettings
                    theme={theme}
                    onClose={() => setShowSettingsModal(false)}
                    onUpdate={handleSettingsUpdate}
                />
            )}
        </>
    );
};

export default CompanyHeader;
