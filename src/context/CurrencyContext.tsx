"use client";

import {
    createContext,
    useContext,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import {
    convertCurrency,
    formatCurrency,
    getCurrencyByCode,
} from "@/lib/currency-data";
import { createStorageStore } from "@/lib/storage-sync";
import type { CurrencyInfo } from "@/lib/types";

interface CurrencyContextValue {
    currency: string;
    setCurrency: (currency: string) => void;
    formatAmount: (amount: number, targetCurrency?: string) => string;
    formatNumber: (value: number, targetCurrency?: string) => string;
    convertAmount: (
        amount: number,
        fromCurrency?: string,
        toCurrency?: string,
    ) => number;
    getCurrentCurrencyData: () => CurrencyInfo;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const currencyStore = createStorageStore<string>(
    "selectedCurrency",
    (raw) => getCurrencyByCode(raw || "USD").code,
);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
    // The selected currency lives in localStorage; read it as an external store
    // so SSR and hydration stay consistent (no setState-in-effect).
    const currency = useSyncExternalStore(
        currencyStore.subscribe,
        currencyStore.getSnapshot,
        currencyStore.getServerSnapshot,
    );

    const handleCurrencyChange = (newCurrency: string) => {
        currencyStore.set(newCurrency);
    };

    const formatAmount = (amount: number, targetCurrency?: string): string => {
        const reportingCurrency = targetCurrency ?? currency;
        const convertedAmount = convertCurrency(
            amount,
            "USD",
            reportingCurrency,
        );
        return formatCurrency(convertedAmount, reportingCurrency);
    };

    const formatNumber = (value: number, targetCurrency?: string): string => {
        const currencyData = getCurrencyByCode(targetCurrency ?? currency);
        return new Intl.NumberFormat(currencyData.locale, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(value);
    };

    const convertAmount = (
        amount: number,
        fromCurrency: string = "USD",
        toCurrency?: string,
    ): number => {
        return convertCurrency(amount, fromCurrency, toCurrency ?? currency);
    };

    const getCurrentCurrencyData = (): CurrencyInfo => {
        return getCurrencyByCode(currency);
    };

    const value: CurrencyContextValue = {
        currency,
        setCurrency: handleCurrencyChange,
        formatAmount,
        formatNumber,
        convertAmount,
        getCurrentCurrencyData,
    };

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
};

/** Access the currency context. Must be used within a <CurrencyProvider>. */
export const useCurrency = (): CurrencyContextValue => {
    const context = useContext(CurrencyContext);
    if (!context) {
        throw new Error("useCurrency must be used within a CurrencyProvider");
    }
    return context;
};

export { CurrencyContext };
export default CurrencyContext;
