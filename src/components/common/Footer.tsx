import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "./Sidebar";
import { PUBLIC_HREFS, TAB_HREFS } from "@/lib/routes";

const FOOTER_LINKS: { label: string; href: string }[] = [
    { label: "Dashboard", href: TAB_HREFS.dashboard },
    { label: "Journal Entries", href: TAB_HREFS.journal },
    { label: "Adjusting Entries", href: TAB_HREFS.adjusting },
    { label: "Reports", href: TAB_HREFS.ledger },
];

const Footer = (): ReactNode => {
    return (
        <footer className="w-full shrink-0 border-t border-slate-200/70 bg-[#F8FAFC]/60 px-4 dark:border-slate-800/70 dark:bg-[#0B0F17]/60 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 py-3.5 sm:flex-row">
                <Link
                    href={PUBLIC_HREFS.home}
                    aria-label="Accora home"
                    className="flex items-center gap-2 text-[13px]"
                >
                    <BrandMark className="size-5 shrink-0" />
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                        Accora
                    </span>
                    <span
                        className="text-slate-300 dark:text-slate-600"
                        aria-hidden="true"
                    >
                        ·
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">
                        Double-entry accounting
                    </span>
                </Link>

                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px]">
                    {FOOTER_LINKS.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="text-slate-500 transition-colors hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
                        >
                            {link.label}
                        </Link>
                    ))}
                    <span
                        className="hidden text-slate-300 sm:inline dark:text-slate-600"
                        aria-hidden="true"
                    >
                        |
                    </span>
                    <span className="hidden text-slate-400 sm:inline dark:text-slate-500">
                        © {new Date().getFullYear()}
                    </span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
