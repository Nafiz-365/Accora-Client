"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import FeatureCarousel from "@/components/common/FeatureCarousel";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { AUTH_HREFS, PUBLIC_HREFS, TAB_HREFS } from "@/lib/routes";
import { useLedger } from "@/context/LedgerContext";
import UserProfile from "@/components/settings/UserProfile";
import { useState } from "react";

const Brand = () => (
  <span className="flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 dark:bg-slate-100">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path
          d="M8 9.5h16M8 16h10M8 22.5h16"
          className="stroke-white dark:stroke-slate-950"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle
          cx="21.5"
          cy="16"
          r="2.4"
          className="fill-teal-400 dark:fill-teal-600"
        />
      </svg>
    </span>
    <span className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
      Accora
    </span>
  </span>
);

export default function LandingPage() {
  const router = useRouter();
  const { user, isLoading, setUser } = useAuth();
  const { clearUserData } = useLedger();
  const [showProfile, setShowProfile] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7fafb] text-slate-900 dark:bg-[#080d14] dark:text-slate-100">
      <header className="fixed inset-x-0 top-0 z-30 h-16 border-b border-white/60 bg-white/60 shadow-sm shadow-slate-950/5 backdrop-blur-2xl backdrop-saturate-150 dark:border-white/15 dark:bg-slate-950/35">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href={PUBLIC_HREFS.home} aria-label="Accora home">
            <Brand />
          </Link>
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-3 sm:gap-6"
          >
            <a
              href="#features"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-teal-700 sm:inline-flex dark:text-slate-300 dark:hover:text-teal-300"
            >
              Features
            </a>
            {isLoading ? (
              <span
                role="status"
                aria-label="Checking your session"
                className="h-10 w-28 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
              />
            ) : user ? (
              <div className="flex items-center gap-2">
                <Button
                  render={<Link href={TAB_HREFS.dashboard} />}
                  nativeButton={false}
                  aria-label="Open dashboard"
                  className="h-10 rounded-xl bg-slate-950 px-3 text-sm font-semibold text-white hover:bg-slate-800 sm:px-4 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
                >
                  Dashboard
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    title={user.name || "Account menu"}
                    aria-label="Account menu"
                    className="inline-flex size-10 items-center justify-center rounded-full ring-2 ring-transparent transition hover:ring-slate-300/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:hover:ring-white/20"
                  >
                    <Avatar className="size-9">
                      <AvatarFallback className="bg-slate-950 text-white dark:bg-teal-400 dark:text-slate-950">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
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
                      onClick={() => router.push(TAB_HREFS.dashboard)}
                    >
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => {
                        void clearUserData().then(() =>
                          router.replace(AUTH_HREFS.signIn),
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
                  className="h-10 gap-2 rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm shadow-teal-950/10 hover:bg-teal-700 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
                >
                  Get started
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden px-5 pb-12 pt-24 sm:px-8 sm:pb-20 sm:pt-28 lg:min-h-[740px] lg:px-10 lg:pb-24 lg:pt-32">
        <Image
          src="/images/hero-financial-workspace.webp"
          alt=""
          fill
          loading="eager"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-950/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/65 to-slate-950/90 md:bg-gradient-to-r md:from-slate-950/90 md:via-slate-950/70 md:to-slate-950/30"
        />
        <div className="relative mx-auto grid w-full min-w-0 max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
        <div className="relative min-w-0">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-teal-100 shadow-sm backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-teal-300" />
            {user ? "WELCOME BACK" : "ACCOUNTING, IN FOCUS"}
          </div>
          <h1 className="max-w-[15ch] font-editorial text-4xl font-medium leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
            A clearer way to keep your books{" "}
            <span className="text-teal-300">in balance.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
            Accora brings your accounts, journal entries, and financial reports
            into one thoughtful workspace—so you can focus on understanding your
            numbers.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {isLoading ? (
              <span
                role="status"
                aria-label="Checking your session"
                className="h-12 w-full max-w-[220px] animate-pulse rounded-xl bg-white/20"
              />
            ) : user ? (
              <>
                <Button
                  render={<Link href={TAB_HREFS.dashboard} />}
                  nativeButton={false}
                  className="h-12 gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-black/20 hover:-translate-y-0.5 hover:bg-teal-300"
                >
                  Open dashboard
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
                  render={<Link href={AUTH_HREFS.signUp} />}
                  nativeButton={false}
                  className="h-12 gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-black/20 hover:-translate-y-0.5 hover:bg-teal-300"
                >
                  Create your account
                </Button>
                <Link
                  href={AUTH_HREFS.signIn}
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  I already have an account
                </Link>
              </>
            )}
          </div>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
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
              Secure account access
            </span>
          </div>
        </div>

        <div className="relative mx-auto hidden w-full min-w-0 max-w-xl lg:mx-0 lg:block">
          <m.div
            className="relative"
            whileHover={{ y: -3 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <Card className="gap-0 rounded-3xl border border-white/20 bg-slate-950/35 p-6 text-white shadow-2xl shadow-black/20 ring-1 ring-white/10 backdrop-blur-2xl sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
                THE ACCORA WORKFLOW
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                The essentials, connected.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-200">
                Move from a well-structured chart to balanced entries and clear
                financial statements.
              </p>
              <div className="mt-7 space-y-3">
                {[
                  {
                    number: "01",
                    title: "Chart of accounts",
                    description: "A clear structure for your accounts.",
                  },
                  {
                    number: "02",
                    title: "Journal entries",
                    description: "Regular and adjusting activity, kept distinct.",
                  },
                  {
                    number: "03",
                    title: "Financial reports",
                    description: "Ledger details and statements in one place.",
                  },
                ].map(({ number, title, description }) => (
                  <m.div
                    key={title}
                    whileHover={{ x: 3 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 font-mono text-xs font-semibold tracking-wider text-teal-200">
                      {number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white">{title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-300">
                        {description}
                      </p>
                    </div>
                  </m.div>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs font-medium text-slate-200">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-teal-300 shadow-[0_0_10px_rgba(94,234,212,0.75)]"
                />
                Double-entry accounting at its core
              </div>
            </Card>
          </m.div>
        </div>
        </div>
      </section>

      <section
        id="features"
        className="scroll-mt-20 border-y border-slate-200/80 bg-white/70 py-12 sm:py-20 dark:border-slate-800 dark:bg-slate-900/30"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-teal-700 dark:text-teal-300">
              THE ESSENTIALS, CONNECTED
            </p>
            <h2 className="mt-3 max-w-[20ch] font-editorial text-3xl font-medium leading-tight tracking-[-0.035em] text-slate-950 sm:text-5xl dark:text-white">
              Your accounting workflow, made simpler.
            </h2>
          </div>
          <div className="mt-8 sm:mt-10">
            <FeatureCarousel />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-20 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[1.75rem] bg-slate-950 px-5 py-6 text-white sm:gap-6 sm:px-10 sm:py-10 md:flex-row md:items-center dark:bg-teal-950/60">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-teal-300">
              {user ? "YOUR WORKSPACE IS READY" : "READY WHEN YOU ARE"}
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
              className="h-11 shrink-0 gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 hover:bg-teal-300"
            >
              Go to dashboard
            </Button>
          ) : (
            <Button
              render={<Link href={AUTH_HREFS.signUp} />}
              nativeButton={false}
              className="h-11 shrink-0 gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 hover:bg-teal-300"
            >
              Get started
            </Button>
          )}
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-x-3 gap-y-4 py-5 sm:grid-cols-2 sm:gap-8 sm:py-10 lg:grid-cols-[1.4fr_0.7fr_0.9fr] lg:gap-12 lg:py-12">
            <div className="col-span-2 flex flex-col items-start gap-2 sm:col-span-2 sm:block lg:col-span-1">
              <Link href={PUBLIC_HREFS.home} aria-label="Accora home">
                <Brand />
              </Link>
              <p className="max-w-sm text-xs leading-4 text-slate-600 sm:mt-4 sm:text-sm sm:leading-6 dark:text-slate-400">
                A calm, organized workspace for keeping your accounts,
                transactions, and reports in view.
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
                  href="#features"
                  className="text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  Features
                </a>
                <Link
                  href={user ? TAB_HREFS.dashboard : AUTH_HREFS.signIn}
                  className="text-slate-600 transition-colors hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300"
                >
                  {user ? "Dashboard" : "Sign in"}
                </Link>
              </nav>
            </div>
            <div className="flex flex-col items-start gap-2 sm:gap-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {user ? "Your workspace" : "Ready to get started?"}
              </h2>
              <p className="max-w-xs text-xs leading-4 text-slate-600 sm:text-sm sm:leading-6 dark:text-slate-400">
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
                        user ? TAB_HREFS.dashboard : AUTH_HREFS.signUp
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
