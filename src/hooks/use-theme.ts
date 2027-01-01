"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createStorageStore } from "@/lib/storage-sync";
import type { Theme } from "@/lib/types";

const themeStore = createStorageStore<Theme>("theme", (raw) =>
    raw === "dark" ? "dark" : "light",
);

/** Persisted light/dark theme, read as an external store (hydration-safe). */
export const useTheme = () => {
    const theme = useSyncExternalStore(
        themeStore.subscribe,
        themeStore.getSnapshot,
        themeStore.getServerSnapshot,
    );

    const toggleTheme = () => {
        themeStore.set(theme === "dark" ? "light" : "dark");
    };

    // Keep the .dark class on <html> in sync with the persisted theme.
    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    return { theme, toggleTheme };
};
