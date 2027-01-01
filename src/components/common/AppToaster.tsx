"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/hooks/use-theme";

/** App-wide toast host (mounted once in the root layout so toasts survive navigation). */
export const AppToaster = () => {
    const { theme } = useTheme();
    return <Toaster richColors position="top-right" theme={theme} />;
};
