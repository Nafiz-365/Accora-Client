import { m } from "framer-motion";
import { useCurrency } from "@/context/CurrencyContext";
import { Card } from "@/components/ui/card";

export interface StatCardProps {
    title: string;
    value: number;
    subtitle?: string;
    isIncome?: boolean;
}

export const StatCard = ({
    title,
    value,
    subtitle,
    isIncome = false,
}: StatCardProps) => {
    const { formatAmount } = useCurrency();

    const valueColor = isIncome
        ? value >= 0
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-rose-700 dark:text-rose-400"
        : "text-slate-900 dark:text-slate-100";

    return (
        <m.div
            className="h-full"
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
        >
            <Card className="h-full p-5 flex flex-col justify-between gap-2.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {title}
                </span>

                <div className="space-y-1">
                    <p
                        className={`font-mono text-xl font-semibold tracking-tight tabular-nums leading-none xl:text-2xl ${valueColor}`}
                    >
                        {formatAmount(value)}
                    </p>
                    {subtitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {subtitle}
                        </p>
                    )}
                </div>
            </Card>
        </m.div>
    );
};
