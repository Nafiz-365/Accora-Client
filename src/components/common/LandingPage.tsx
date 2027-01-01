"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
    AnimatePresence,
    m,
    useScroll,
    useSpring,
    useTransform,
} from "framer-motion";
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    FileSpreadsheet,
    FolderTree,
    Landmark,
    Moon,
    Scale,
    Sun,
} from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import FeatureCarousel from "@/components/common/FeatureCarousel";
import { BrandMark } from "@/components/common/Sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { useLedger } from "@/context/LedgerContext";
import { useTheme } from "@/hooks/use-theme";
import { AUTH_HREFS, PUBLIC_HREFS, TAB_HREFS } from "@/lib/routes";
import UserProfile from "@/components/settings/UserProfile";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const heroContainer = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.05,
        },
    },
};

const heroItem = {
    hidden: { opacity: 0, y: 20 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: EASE_OUT_EXPO },
    },
};

type PreviewTab = "journal" | "trial" | "balance";

const PREVIEW_TABS: { id: PreviewTab; label: string }[] = [
    { id: "journal", label: "Journal" },
    { id: "trial", label: "Trial Balance" },
    { id: "balance", label: "Balance Sheet" },
];

const WORKFLOW_STEPS = [
    {
        number: "01",
        title: "Structure your chart of accounts",
        description:
            "Start with a clean hierarchy across assets, liabilities, equity, revenue, and expenses—pre-seeded defaults ready to customize.",
        icon: FolderTree,
        detail: "Normal-side tracking built in",
    },
    {
        number: "02",
        title: "Post balanced journal & adjusting entries",
        description:
            "Keep day-to-day entries distinct from period-end accruals and deferrals. Every entry is checked so debits equal credits before saving.",
        icon: FileSpreadsheet,
        detail: "Real-time double-entry guard",
    },
    {
        number: "03",
        title: "Read ledger & statements instantly",
        description:
            "Drill into account activity inside the General Ledger, reconcile the Trial Balance, and print clean Income Statements and Balance Sheets.",
        icon: BookOpen,
        detail: "Print-ready financial reports",
    },
];

const Brand = () => (
    <span className="flex items-center gap-2 sm:gap-2.5">
        <BrandMark className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9" />
        <span className="font-display text-lg font-semibold tracking-tight text-slate-950 sm:text-xl dark:text-white">
            Accora
        </span>
    </span>
);

const HeroPreviewCard = () => {
    const [activeTab, setActiveTab] = useState<PreviewTab>("journal");
    const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setSpotlight({ x, y, active: true });
    };

    return (
        <m.div
            initial={{ opacity: 0, y: 26, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.18, ease: EASE_OUT_EXPO }}
            onPointerMove={handlePointerMove}
            onPointerLeave={() =>
                setSpotlight((prev) => ({ ...prev, active: false }))
            }
            className="relative"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-px rounded-[1.6rem] transition-opacity duration-300"
                style={{
                    opacity: spotlight.active ? 1 : 0,
                    background: `radial-gradient(360px circle at ${spotlight.x}% ${spotlight.y}%, rgba(45, 212, 191, 0.45), transparent 60%)`,
                }}
            />

            <Card className="relative gap-0 overflow-hidden rounded-3xl border border-white/20 bg-slate-950/60 p-5 text-white shadow-2xl shadow-black/35 ring-1 ring-white/10 backdrop-blur-2xl sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.8)]" />
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-teal-200">
                            Interactive Preview
                        </span>
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                        Sample data
                    </span>
                </div>

                <div
                    role="tablist"
                    aria-label="Preview views"
                    className="mt-4 inline-flex w-full rounded-xl border border-white/10 bg-white/4 p-1"
                >
                    {PREVIEW_TABS.map((tab) => {
                        const isSelected = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => setActiveTab(tab.id)}
                                className={`relative flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${
                                    isSelected
                                        ? "text-slate-950"
                                        : "text-slate-300 hover:text-white"
                                }`}
                            >
                                {isSelected && (
                                    <m.span
                                        layoutId="landing-preview-pill"
                                        transition={{
                                            type: "spring",
                                            stiffness: 420,
                                            damping: 32,
                                        }}
                                        className="absolute inset-0 rounded-lg bg-teal-300 shadow-sm"
                                    />
                                )}
                                <span className="relative z-10">
                                    {tab.label}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-5 min-h-53">
                    <AnimatePresence mode="wait">
                        {activeTab === "journal" && (
                            <m.div
                                key="journal"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.22, ease: "easeOut" }}
                                className="space-y-3"
                            >
                                <div className="flex items-center justify-between text-xs text-slate-300">
                                    <span className="font-medium text-white">
                                        Monthly office rent
                                    </span>
                                    <span className="font-mono text-slate-400">
                                        2026-01-31
                                    </span>
                                </div>

                                <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/3 text-xs">
                                    <div className="grid grid-cols-12 items-center px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                        <span className="col-span-6">
                                            Account
                                        </span>
                                        <span className="col-span-3 text-right">
                                            Debit
                                        </span>
                                        <span className="col-span-3 text-right">
                                            Credit
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-12 items-center px-3.5 py-3">
                                        <span className="col-span-6 truncate text-slate-100">
                                            5011 · Office Rent
                                        </span>
                                        <span className="col-span-3 text-right font-mono tabular-nums text-teal-200">
                                            $2,400.00
                                        </span>
                                        <span className="col-span-3 text-right font-mono text-slate-500">
                                            —
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-12 items-center px-3.5 py-3">
                                        <span className="col-span-6 truncate pl-3 text-slate-200">
                                            1001 · Cash - Bank
                                        </span>
                                        <span className="col-span-3 text-right font-mono text-slate-500">
                                            —
                                        </span>
                                        <span className="col-span-3 text-right font-mono tabular-nums text-slate-100">
                                            $2,400.00
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between rounded-xl border border-teal-400/25 bg-teal-400/10 px-3.5 py-2.5 text-xs">
                                    <span className="inline-flex items-center gap-2 font-medium text-teal-200">
                                        <CheckCircle2 className="size-3.5" />
                                        Debits equal credits
                                    </span>
                                    <span className="font-mono font-semibold tabular-nums text-white">
                                        $2,400.00
                                    </span>
                                </div>
                            </m.div>
                        )}

                        {activeTab === "trial" && (
                            <m.div
                                key="trial"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.22, ease: "easeOut" }}
                                className="space-y-3"
                            >
                                <div className="flex items-center justify-between text-xs">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-white">
                                        <Scale className="size-3.5 text-teal-300" />
                                        Unadjusted totals
                                    </span>
                                    <span className="font-mono text-[11px] text-teal-200">
                                        Diff $0.00
                                    </span>
                                </div>

                                <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/3 text-xs">
                                    {[
                                        {
                                            code: "1001",
                                            name: "Cash - Bank",
                                            dr: "$14,800.00",
                                            cr: "—",
                                        },
                                        {
                                            code: "3000",
                                            name: "Owner's Capital",
                                            dr: "—",
                                            cr: "$12,000.00",
                                        },
                                        {
                                            code: "4001",
                                            name: "Service Revenue",
                                            dr: "—",
                                            cr: "$5,200.00",
                                        },
                                        {
                                            code: "5011",
                                            name: "Office Rent",
                                            dr: "$2,400.00",
                                            cr: "—",
                                        },
                                    ].map((row) => (
                                        <div
                                            key={row.code}
                                            className="grid grid-cols-12 items-center px-3.5 py-2.5"
                                        >
                                            <span className="col-span-6 truncate text-slate-200">
                                                <span className="mr-1.5 font-mono text-slate-400">
                                                    {row.code}
                                                </span>
                                                {row.name}
                                            </span>
                                            <span className="col-span-3 text-right font-mono tabular-nums text-teal-200">
                                                {row.dr}
                                            </span>
                                            <span className="col-span-3 text-right font-mono tabular-nums text-slate-100">
                                                {row.cr}
                                            </span>
                                        </div>
                                    ))}
                                    <div className="grid grid-cols-12 items-center bg-white/4 px-3.5 py-2.5 font-mono font-semibold tabular-nums text-white">
                                        <span className="col-span-6 font-sans text-slate-300">
                                            Totals
                                        </span>
                                        <span className="col-span-3 text-right text-teal-200">
                                            $17,200.00
                                        </span>
                                        <span className="col-span-3 text-right">
                                            $17,200.00
                                        </span>
                                    </div>
                                </div>
                            </m.div>
                        )}

                        {activeTab === "balance" && (
                            <m.div
                                key="balance"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.22, ease: "easeOut" }}
                                className="space-y-4"
                            >
                                <div className="flex items-center justify-between text-xs">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-white">
                                        <Landmark className="size-3.5 text-teal-300" />
                                        Assets = Liabilities + Equity
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-200">
                                        <CheckCircle2 className="size-3" />
                                        Balanced
                                    </span>
                                </div>

                                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/3 p-4">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-300">
                                                Total Assets
                                            </span>
                                            <span className="font-mono font-semibold tabular-nums text-white">
                                                $14,800.00
                                            </span>
                                        </div>
                                        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                                            <m.div
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{
                                                    duration: 0.65,
                                                    ease: EASE_OUT_EXPO,
                                                }}
                                                style={{
                                                    transformOrigin: "left",
                                                }}
                                                className="h-full w-full rounded-full bg-linear-to-r from-teal-400 to-cyan-300"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-300">
                                                Liabilities + Equity
                                            </span>
                                            <span className="font-mono font-semibold tabular-nums text-white">
                                                $14,800.00
                                            </span>
                                        </div>
                                        <div className="flex h-2.5 gap-1 overflow-hidden rounded-full bg-white/10">
                                            <m.div
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{
                                                    duration: 0.6,
                                                    delay: 0.1,
                                                    ease: EASE_OUT_EXPO,
                                                }}
                                                style={{
                                                    transformOrigin: "left",
                                                }}
                                                className="h-full w-[81%] rounded-l-full bg-sky-400"
                                            />
                                            <m.div
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                transition={{
                                                    duration: 0.45,
                                                    delay: 0.22,
                                                    ease: EASE_OUT_EXPO,
                                                }}
                                                style={{
                                                    transformOrigin: "left",
                                                }}
                                                className="h-full w-[19%] rounded-r-full bg-emerald-400"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-slate-400">
                                            <span>Capital: $12,000.00</span>
                                            <span>Net Income: $2,800.00</span>
                                        </div>
                                    </div>
                                </div>
                            </m.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-[11px] text-slate-400">
                    <span>Double-entry accounting engine</span>
                    <svg
                        width="64"
                        height="14"
                        viewBox="0 0 64 14"
                        fill="none"
                        aria-hidden="true"
                    >
                        <m.path
                            d="M2 11 C14 10, 18 3, 30 6 C42 9, 48 2, 62 3"
                            stroke="#5eead4"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            initial={{ pathLength: 0, opacity: 0.4 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{
                                duration: 1.1,
                                delay: 0.35,
                                ease: EASE_OUT_EXPO,
                            }}
                        />
                    </svg>
                </div>
            </Card>
        </m.div>
    );
};

export default function LandingPage() {
    const router = useRouter();
    const { user, isLoading, setUser } = useAuth();
    const { clearUserData } = useLedger();
    const { theme, toggleTheme } = useTheme();
    const [showProfile, setShowProfile] = useState(false);

    const heroRef = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 240,
        damping: 34,
        restDelta: 0.001,
    });

    const { scrollYProgress: heroScroll } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"],
    });
    const bgY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
    const bgScale = useTransform(heroScroll, [0, 1], [1.03, 1.1]);

    return (
        <main className="min-h-screen overflow-x-clip bg-[#f7fafb] text-slate-900 dark:bg-[#080d14] dark:text-slate-100">
            <header className="fixed inset-x-0 top-0 z-30 h-14 border-b border-white/60 bg-white/75 shadow-sm shadow-slate-950/5 backdrop-blur-2xl backdrop-saturate-150 sm:h-16 dark:border-white/10 dark:bg-slate-950/65">
                <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-10">
                    <Link
                        href={PUBLIC_HREFS.home}
                        aria-label="Accora home"
                        className="group"
                    >
                        <Brand />
                    </Link>
                    <nav
                        aria-label="Main navigation"
                        className="flex items-center gap-2 sm:gap-5"
                    >
                        <a
                            href="#workflow"
                            className="hidden text-sm font-medium text-slate-600 transition hover:text-teal-700 md:inline-flex dark:text-slate-300 dark:hover:text-teal-300"
                        >
                            Workflow
                        </a>
                        <a
                            href="#features"
                            className="hidden text-sm font-medium text-slate-600 transition hover:text-teal-700 sm:inline-flex dark:text-slate-300 dark:hover:text-teal-300"
                        >
                            Features
                        </a>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            aria-label={
                                theme === "dark"
                                    ? "Switch to light mode"
                                    : "Switch to dark mode"
                            }
                            className="size-9 rounded-xl text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10"
                        >
                            {theme === "dark" ? (
                                <Sun className="size-4 text-amber-400" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </Button>

                        {isLoading ? (
                            <span
                                role="status"
                                aria-label="Checking your session"
                                className="h-9 w-20 animate-pulse rounded-xl bg-slate-200 sm:h-10 sm:w-28 dark:bg-slate-800"
                            />
                        ) : user ? (
                            <div className="flex items-center gap-2">
                                <Button
                                    render={<Link href={TAB_HREFS.dashboard} />}
                                    nativeButton={false}
                                    aria-label="Open dashboard"
                                    className="hidden h-10 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800 sm:inline-flex dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
                                >
                                    Dashboard
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        title={user.name || "Account menu"}
                                        aria-label="Account menu"
                                        className="inline-flex size-9 items-center justify-center rounded-full ring-2 ring-transparent transition hover:ring-slate-300/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 sm:size-10 dark:hover:ring-white/20"
                                    >
                                        <Avatar className="size-8 sm:size-9">
                                            <AvatarFallback className="bg-slate-950 text-white dark:bg-teal-400 dark:text-slate-950">
                                                {user.name
                                                    ?.charAt(0)
                                                    ?.toUpperCase() || "U"}
                                            </AvatarFallback>
                                        </Avatar>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-56 border-white/50 bg-white/90 shadow-xl backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-900/90"
                                    >
                                        <div className="flex flex-col gap-0.5 px-2 py-1.5">
                                            <p className="truncate text-sm font-medium">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => setShowProfile(true)}
                                        >
                                            <span>Profile</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                router.push(TAB_HREFS.dashboard)
                                            }
                                        >
                                            <span>Dashboard</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            variant="destructive"
                                            onClick={() => {
                                                void clearUserData().then(() =>
                                                    router.replace(
                                                        AUTH_HREFS.signIn,
                                                    ),
                                                );
                                            }}
                                        >
                                            <span>Sign out</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ) : (
                            <>
                                <Link
                                    href={AUTH_HREFS.signIn}
                                    className="hidden text-sm font-medium text-slate-600 transition hover:text-teal-700 sm:inline-flex dark:text-slate-300 dark:hover:text-teal-300"
                                >
                                    Sign in
                                </Link>
                                <Button
                                    render={<Link href={AUTH_HREFS.signUp} />}
                                    nativeButton={false}
                                    className="h-9 gap-2 rounded-xl bg-teal-600 px-3 text-xs font-semibold text-white shadow-sm shadow-teal-950/10 hover:bg-teal-700 sm:h-10 sm:px-4 sm:text-sm dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
                                >
                                    Get started
                                </Button>
                            </>
                        )}
                    </nav>
                </div>
                <m.div
                    aria-hidden="true"
                    style={{ scaleX, transformOrigin: "left" }}
                    className="h-0.5 w-full bg-linear-to-r from-teal-500 via-cyan-400 to-teal-300"
                />
            </header>

            <section
                ref={heroRef}
                className="relative isolate flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden px-4 pb-12 pt-24 sm:min-h-[calc(100svh-4rem)] sm:px-8 sm:pb-20 sm:pt-32 lg:min-h-190 lg:px-10 lg:pb-24 lg:pt-36"
            >
                <m.div
                    aria-hidden="true"
                    style={{ y: bgY, scale: bgScale }}
                    className="pointer-events-none absolute inset-0"
                >
                    <Image
                        src="/images/hero-financial-workspace.webp"
                        alt=""
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover object-center"
                    />
                </m.div>
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-slate-950/35"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-b from-slate-950/85 via-slate-950/70 to-slate-950/92 md:bg-linear-to-r md:from-slate-950/92 md:via-slate-950/72 md:to-slate-950/40"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-24 top-1/3 hidden h-80 w-80 rounded-full bg-teal-400/15 blur-3xl sm:block"
                />

                <div className="relative mx-auto grid w-full min-w-0 max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-16">
                    <m.div
                        variants={heroContainer}
                        initial="hidden"
                        animate="show"
                        className="relative min-w-0"
                    >
                        <m.div
                            variants={heroItem}
                            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-teal-100 shadow-sm backdrop-blur-md"
                        >
                            <span className="h-2 w-2 rounded-full bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.85)]" />
                            {user ? "WELCOME BACK" : "ACCOUNTING, IN FOCUS"}
                        </m.div>

                        <m.h1
                            variants={heroItem}
                            className="max-w-[15ch] font-editorial text-[2rem] font-medium leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
                        >
                            A clearer way to keep your books{" "}
                            <span className="text-teal-300">in balance.</span>
                        </m.h1>

                        <m.p
                            variants={heroItem}
                            className="mt-6 max-w-lg text-base leading-7 text-slate-200 sm:text-lg sm:leading-8"
                        >
                            Accora brings your accounts, journal entries, and
                            financial reports into one calm workspace—so every
                            debit, credit, and statement stays effortlessly
                            clear.
                        </m.p>

                        <m.div
                            variants={heroItem}
                            className="mt-8 flex flex-col gap-3 sm:flex-row"
                        >
                            {isLoading ? (
                                <span
                                    role="status"
                                    aria-label="Checking your session"
                                    className="h-12 w-full max-w-55 animate-pulse rounded-xl bg-white/20"
                                />
                            ) : user ? (
                                <>
                                    <Button
                                        render={
                                            <Link href={TAB_HREFS.dashboard} />
                                        }
                                        nativeButton={false}
                                        className="group h-12 gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:bg-teal-300"
                                    >
                                        <span>Open dashboard</span>
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                    <a
                                        href="#features"
                                        className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                                    >
                                        Explore features
                                    </a>
                                </>
                            ) : (
                                <>
                                    <Button
                                        render={
                                            <Link href={AUTH_HREFS.signUp} />
                                        }
                                        nativeButton={false}
                                        className="group h-12 gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:bg-teal-300"
                                    >
                                        <span>Create your account</span>
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                    <Link
                                        href={AUTH_HREFS.signIn}
                                        className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                                    >
                                        I already have an account
                                    </Link>
                                </>
                            )}
                        </m.div>

                        <m.div
                            variants={heroItem}
                            className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-200 sm:text-sm"
                        >
                            <span className="inline-flex items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className="size-2 rounded-full bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.75)]"
                                />
                                Built around double-entry
                            </span>
                            <span className="hidden items-center gap-2 sm:inline-flex">
                                <span
                                    aria-hidden="true"
                                    className="size-2 rounded-full bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.75)]"
                                />
                                144 reporting currencies
                            </span>
                        </m.div>
                    </m.div>

                    {/* Interactive preview card shown on tablet & desktop to keep mobile hero crisp */}
                    <div className="relative mx-auto hidden w-full min-w-0 max-w-xl md:block lg:mx-0">
                        <HeroPreviewCard />
                    </div>
                </div>
            </section>

            <section
                id="workflow"
                className="scroll-mt-20 py-12 sm:py-20 lg:py-24"
            >
                <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:gap-10 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:px-10">
                    <div className="lg:sticky lg:top-28 lg:self-start">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">
                            How it works
                        </p>
                        <h2 className="mt-3 font-editorial text-3xl font-medium leading-tight tracking-[-0.03em] text-slate-950 sm:text-4xl dark:text-white">
                            Three calm steps from chart to statement.
                        </h2>
                        <p className="mt-4 max-w-md text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-400">
                            Every part of Accora connects cleanly—no
                            spreadsheets to patch, no manual reconciliation
                            formulas to maintain.
                        </p>
                    </div>

                    <div className="space-y-5">
                        {WORKFLOW_STEPS.map((step, index) => {
                            const Icon = step.icon;
                            return (
                                <m.div
                                    key={step.number}
                                    initial={{ opacity: 0, y: 24 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.25 }}
                                    transition={{
                                        duration: 0.5,
                                        delay: index * 0.08,
                                        ease: EASE_OUT_EXPO,
                                    }}
                                >
                                    <Card className="group flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-md sm:flex-row sm:items-start sm:gap-5 sm:p-7 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-teal-400/40">
                                        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                                            <span className="flex size-11 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950/60 dark:text-teal-300 dark:group-hover:bg-teal-400 dark:group-hover:text-slate-950">
                                                <Icon className="size-5" />
                                            </span>
                                            <span className="font-mono text-xs font-semibold text-slate-400">
                                                {step.number}
                                            </span>
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                                                {step.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                                {step.description}
                                            </p>
                                            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-300">
                                                <CheckCircle2 className="size-3.5" />
                                                {step.detail}
                                            </span>
                                        </div>
                                    </Card>
                                </m.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section
                id="features"
                className="scroll-mt-20 border-y border-slate-200/80 bg-white/75 py-12 sm:py-20 lg:py-24 dark:border-slate-800 dark:bg-slate-900/35"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
                    <m.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                        className="max-w-3xl"
                    >
                        <p className="text-xs font-semibold tracking-[0.16em] text-teal-700 dark:text-teal-300">
                            THE ESSENTIALS, CONNECTED
                        </p>
                        <h2 className="mt-3 max-w-[20ch] font-editorial text-3xl font-medium leading-tight tracking-[-0.035em] text-slate-950 sm:text-5xl dark:text-white">
                            Your accounting workflow, made simpler.
                        </h2>
                    </m.div>
                    <div className="mt-8 sm:mt-10">
                        <FeatureCarousel />
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
                <m.div
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                    className="relative overflow-hidden rounded-2xl bg-slate-950 px-5 py-7 text-white sm:rounded-[2rem] sm:px-12 sm:py-12 dark:border dark:border-teal-500/20 dark:bg-teal-950/50"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-24 hidden h-72 w-72 rounded-full bg-teal-400/20 blur-3xl sm:block"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-28 -left-20 hidden h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl sm:block"
                    />
                    <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-2xl">
                            <p className="text-xs font-semibold tracking-[0.16em] text-teal-300">
                                {user
                                    ? "YOUR WORKSPACE IS READY"
                                    : "READY WHEN YOU ARE"}
                            </p>
                            <h2 className="mt-3 font-editorial text-2xl font-medium tracking-tight sm:text-4xl">
                                {user
                                    ? `Welcome back, ${user.name}.`
                                    : "Bring your books into focus."}
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-300">
                                {user
                                    ? "Continue to your accounting workspace."
                                    : "Create an account to start using your Accora workspace."}
                            </p>
                        </div>
                        {isLoading ? (
                            <span
                                role="status"
                                aria-label="Checking your session"
                                className="h-11 w-36 animate-pulse rounded-xl bg-white/10"
                            />
                        ) : user ? (
                            <Button
                                render={<Link href={TAB_HREFS.dashboard} />}
                                nativeButton={false}
                                className="group h-12 w-full shrink-0 gap-2 rounded-xl bg-teal-400 px-6 text-sm font-semibold text-slate-950 transition-all hover:-translate-y-0.5 hover:bg-teal-300 md:w-auto"
                            >
                                <span>Go to dashboard</span>
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                        ) : (
                            <Button
                                render={<Link href={AUTH_HREFS.signUp} />}
                                nativeButton={false}
                                className="group h-12 w-full shrink-0 gap-2 rounded-xl bg-teal-400 px-6 text-sm font-semibold text-slate-950 transition-all hover:-translate-y-0.5 hover:bg-teal-300 md:w-auto"
                            >
                                <span>Get started</span>
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                            </Button>
                        )}
                    </div>
                </m.div>
            </section>

            <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
                <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
                    <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-x-4 gap-y-6 py-8 sm:grid-cols-2 sm:gap-8 sm:py-10 lg:grid-cols-[1.4fr_0.7fr_0.9fr] lg:gap-12 lg:py-12">
                        <div className="col-span-2 flex flex-col items-start gap-2 sm:col-span-2 sm:block lg:col-span-1">
                            <Link
                                href={PUBLIC_HREFS.home}
                                aria-label="Accora home"
                                className="group"
                            >
                                <Brand />
                            </Link>
                            <p className="max-w-sm text-xs leading-5 text-slate-600 sm:mt-4 sm:text-sm sm:leading-6 dark:text-slate-400">
                                A calm, organized workspace for keeping your
                                accounts, transactions, and reports in view.
                            </p>
                        </div>
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                                Explore
                            </h2>
                            <nav
                                aria-label="Footer navigation"
                                className="mt-2 flex flex-col items-start gap-2 text-sm sm:mt-4 sm:gap-3"
                            >
                                <a
                                    href="#workflow"
                                    className="text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                                >
                                    Workflow
                                </a>
                                <a
                                    href="#features"
                                    className="text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                                >
                                    Features
                                </a>
                                <Link
                                    href={
                                        user
                                            ? TAB_HREFS.dashboard
                                            : AUTH_HREFS.signIn
                                    }
                                    className="text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                                >
                                    {user ? "Dashboard" : "Sign in"}
                                </Link>
                            </nav>
                        </div>
                        <div className="flex flex-col items-start gap-2 sm:gap-3">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                                {user
                                    ? "Your workspace"
                                    : "Ready to get started?"}
                            </h2>
                            <p className="max-w-xs text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6 dark:text-slate-400">
                                {user
                                    ? "Continue to your accounting workspace."
                                    : "Create an account to bring your books into focus."}
                            </p>
                            {isLoading ? (
                                <span
                                    role="status"
                                    aria-label="Checking your session"
                                    className="h-10 w-32 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
                                />
                            ) : (
                                <Button
                                    render={
                                        <Link
                                            href={
                                                user
                                                    ? TAB_HREFS.dashboard
                                                    : AUTH_HREFS.signUp
                                            }
                                        />
                                    }
                                    nativeButton={false}
                                    className="mt-1 h-9 gap-1.5 rounded-xl bg-slate-950 px-3 text-xs font-semibold text-white hover:bg-slate-800 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
                                >
                                    {user ? "Open dashboard" : "Create account"}
                                </Button>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-slate-200/80 py-3 text-[11px] text-slate-500 sm:flex-row sm:gap-2 sm:py-5 sm:text-xs dark:border-slate-800 dark:text-slate-400">
                        <p>© Accora. All rights reserved.</p>
                        <p>Clear books. Confident decisions.</p>
                    </div>
                </div>
            </footer>
            {showProfile && user && (
                <UserProfile
                    user={user}
                    onClose={() => setShowProfile(false)}
                    onUpdate={setUser}
                />
            )}
        </main>
    );
}
