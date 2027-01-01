import type { Metadata } from "next";
import {
    DM_Sans,
    IBM_Plex_Mono,
    Lora,
    Plus_Jakarta_Sans,
} from "next/font/google";
import { AppProviders } from "@/components/common/AppProviders";
import { AppToaster } from "@/components/common/AppToaster";
import "./globals.css";

const dmSans = DM_Sans({
    subsets: ["latin"],
    variable: "--font-dm-sans",
});

const plexMono = IBM_Plex_Mono({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    variable: "--font-plex-mono",
});

const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-jakarta",
});

const lora = Lora({
    subsets: ["latin"],
    variable: "--font-lora",
});

export const metadata: Metadata = {
    title: "Accora — General Ledger & Accounting",
    description:
        "Accora — Double-entry general ledger, chart of accounts, trial balance, and real-time financial statements.",
    openGraph: {
        title: "Accora — General Ledger & Accounting",
        description:
            "Double-entry general ledger, chart of accounts, trial balance, and real-time financial statements.",
        type: "website",
    },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${dmSans.variable} ${plexMono.variable} ${jakarta.variable} ${lora.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <AppProviders>
                    {children}
                    <AppToaster />
                </AppProviders>
            </body>
        </html>
    );
}
