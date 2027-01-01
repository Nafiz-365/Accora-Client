"use client";

import type { ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { AuthProvider } from "@/context/AuthContext";
import { LedgerProvider } from "@/context/LedgerContext";
import { CurrencyProvider } from "@/context/CurrencyContext";

/** Global client providers, mounted once in the root layout (Salonique pattern). */
export const AppProviders = ({ children }: { children: ReactNode }) => (
    <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation} strict>
            <AuthProvider>
                <LedgerProvider>
                    <CurrencyProvider>{children}</CurrencyProvider>
                </LedgerProvider>
            </AuthProvider>
        </LazyMotion>
    </MotionConfig>
);
