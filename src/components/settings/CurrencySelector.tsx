"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { currencies, getCurrencyByCode } from "@/lib/currency-data";
import type { CurrencyInfo } from "@/lib/types";

interface CurrencySelectorProps {
    selectedCurrency: string;
    onCurrencyChange: (code: string) => void;
    fullWidth?: boolean;
}

const CurrencySelector = ({
    selectedCurrency,
    onCurrencyChange,
    fullWidth = false,
}: CurrencySelectorProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const currentCurrency: CurrencyInfo = getCurrencyByCode(selectedCurrency);

    const filteredCurrencies = useMemo(() => {
        const searchTerm = query.trim().toLowerCase();
        if (!searchTerm) return currencies;
        return currencies.filter(
            (currency) =>
                currency.code.toLowerCase().includes(searchTerm) ||
                currency.name.toLowerCase().includes(searchTerm) ||
                currency.country.toLowerCase().includes(searchTerm),
        );
    }, [query]);

    const handleSelect = (currency: CurrencyInfo): void => {
        onCurrencyChange(currency.code);
        setIsOpen(false);
        setQuery("");
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger
                render={
                    <Button
                        type="button"
                        variant="outline"
                        className={`justify-between ${
                            fullWidth ? "w-full" : "w-72"
                        }`}
                        aria-label="Select reporting currency"
                    />
                }
            >
                <span className="flex min-w-0 items-center gap-2">
                    <span className="text-base leading-none">
                        {currentCurrency.flag}
                    </span>
                    <span className="font-mono font-medium">
                        {currentCurrency.code}
                    </span>
                    {fullWidth && (
                        <span className="truncate text-muted-foreground">
                            — {currentCurrency.name}
                        </span>
                    )}
                </span>
                <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className={`p-0 ${
                    fullWidth ? "w-[var(--anchor-width)]" : "w-72"
                }`}
            >
                <Command shouldFilter={false}>
                    <CommandInput
                        value={query}
                        onValueChange={setQuery}
                        placeholder="Search currency..."
                    />
                    <CommandList>
                        {filteredCurrencies.length === 0 ? (
                            <CommandEmpty>No matching currencies</CommandEmpty>
                        ) : (
                            <CommandGroup>
                                {filteredCurrencies.map((currency) => {
                                    const isSelected =
                                        currency.code === currentCurrency.code;
                                    return (
                                        <CommandItem
                                            key={currency.code}
                                            value={`${currency.code} ${currency.name} ${currency.country}`}
                                            onSelect={() =>
                                                handleSelect(currency)
                                            }
                                        >
                                            <span className="text-lg leading-none">
                                                {currency.flag}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate">
                                                    {currency.country}
                                                </span>
                                                <span className="block truncate text-xs text-muted-foreground">
                                                    {currency.name}
                                                </span>
                                            </span>
                                            <span className="font-mono text-xs text-muted-foreground">
                                                {currency.code}
                                            </span>
                                            {isSelected && (
                                                <Check className="size-4 text-primary" />
                                            )}
                                        </CommandItem>
                                    );
                                })}
                            </CommandGroup>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export default CurrencySelector;
