"use client";

import { useRouter } from "next/navigation";
import AuthPage from "@/components/auth/AuthPage";
import { useTheme } from "@/hooks/use-theme";
import { PUBLIC_HREFS } from "@/lib/routes";

export default function SignUpPage() {
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();

    return (
        <AuthPage
            theme={theme}
            toggleTheme={toggleTheme}
            initialView="signup"
            onAuthenticated={() => {
                router.replace(PUBLIC_HREFS.home);
            }}
        />
    );
}
