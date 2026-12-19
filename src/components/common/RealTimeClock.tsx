import { useState, useEffect } from "react";
import { getCurrencyByCode } from "@/lib/currency-data";

// Local props contract (no shared type exists for this component).
interface RealTimeClockProps {
    currency: string;
}

const RealTimeClock = ({ currency }: RealTimeClockProps) => {
    const [time, setTime] = useState<Date>(new Date());
    const currencyData = getCurrencyByCode(currency);

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (): string => {
        try {
            return new Intl.DateTimeFormat("en-US", {
                timeZone: currencyData.timezone,
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            }).format(time);
        } catch {
            return time.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            });
        }
    };

    const formatDate = (): string => {
        try {
            return new Intl.DateTimeFormat("en-US", {
                timeZone: currencyData.timezone,
                month: "short",
                day: "numeric",
                year: "numeric",
            }).format(time);
        } catch {
            return time.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            });
        }
    };

    const city: string =
        currencyData.timezone.split("/")[1]?.replace(/_/g, " ") ||
        currencyData.country;

    return (
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
            <span className="text-slate-700 dark:text-slate-200 font-medium">
                {formatTime()}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
            </span>
            <span>{formatDate()}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
            </span>
            <span className="font-sans">{city}</span>
        </div>
    );
};

export default RealTimeClock;
