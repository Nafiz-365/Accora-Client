"use client";

import Link from "next/link";
import AppLayout from "@/components/common/AppLayout";
import { TAB_HREFS } from "@/lib/routes";

/**
 * 404 inside the app shell — every URL, including unknown ones, keeps the
 * same sidebar + navbar + footer as the routed pages (Next's default
 * not-found renders bare, outside the (app) group layout).
 */
export default function NotFound() {
    return (
        <AppLayout>
            <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
                <p className="font-mono text-6xl font-semibold text-teal-600 dark:text-teal-400">
                    404
                </p>
                <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                    Page not found
                </h1>
                <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
                    The page you are looking for does not exist or has moved.
                </p>
                <Link
                    href={TAB_HREFS.dashboard}
                    className="mt-2 inline-flex items-center gap-2 rounded-md bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F17]"
                >
                    Back to Overview
                </Link>
            </div>
        </AppLayout>
    );
}
