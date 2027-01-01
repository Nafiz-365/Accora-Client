"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import {
    ArrowRight,
    Eye,
    EyeOff,
    Loader2,
    Moon,
    ShieldCheck,
    Sun,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/api";
import { BrandMark } from "../common/Sidebar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AUTH_HREFS, PUBLIC_HREFS } from "@/lib/routes";
import type { AuthPageProps } from "@/lib/types";

interface AuthFormData {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

const AuthPage = ({
    onAuthenticated,
    theme,
    toggleTheme,
    initialView = "login",
}: AuthPageProps) => {
    const isLoginView = initialView === "login";
    const [formData, setFormData] = useState<AuthFormData>({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [errorMessage, setErrorMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);

    const passwordStrength = useMemo(() => {
        const password = formData.password;
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;
        return strength;
    }, [formData.password]);

    const strengthLabel = ["Weak", "Weak", "Fair", "Good", "Strong"][
        passwordStrength
    ];

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        setErrorMessage("");

        if (!formData.email || !formData.password) {
            setErrorMessage("Enter your email address and password.");
            return;
        }

        if (!isLoginView) {
            if (!formData.name) {
                setErrorMessage("Enter your full name.");
                return;
            }
            if (formData.password !== formData.confirmPassword) {
                setErrorMessage("Your passwords do not match.");
                return;
            }
            if (passwordStrength < 2) {
                setErrorMessage(
                    "Choose a stronger password with at least 8 characters and a mix of character types.",
                );
                return;
            }
        }

        setIsLoading(true);
        try {
            if (isLoginView) {
                const { data, error } = await authClient.signIn.email({
                    email: formData.email,
                    password: formData.password,
                    rememberMe,
                });
                if (error || !data?.user) {
                    throw new Error(error?.message || "Sign in failed.");
                }
                toast.success("Signed in successfully.");
                onAuthenticated();
                return;
            }

            const { data, error } = await authClient.signUp.email({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            });
            if (error) throw new Error(error.message || "Sign up failed.");
            if (!data?.user || !data.token) {
                throw new Error(
                    "Your account was created, but automatic sign-in failed. Please sign in to continue.",
                );
            }

            toast.success("Account created successfully.");
            onAuthenticated();
        } catch (error) {
            setErrorMessage(
                getErrorMessage(error) ||
                    "We could not complete your request. Please try again.",
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#080d14] dark:text-slate-100">
            <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[1.05fr_0.95fr]">
                <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-[#0b1621] px-12 py-10 text-white lg:flex xl:px-16">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-36 -top-32 h-112 w-md rounded-full bg-teal-400/10 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-48 -left-36 h-136 w-136 rounded-full bg-cyan-500/10 blur-3xl"
                    />

                    <Link
                        href={PUBLIC_HREFS.home}
                        aria-label="Accora home"
                        className="relative flex items-center gap-3"
                    >
                        <div className="rounded-xl bg-white p-1.5">
                            <BrandMark className="h-8 w-8" />
                        </div>
                        <span className="font-display text-xl font-semibold tracking-tight">
                            Accora
                        </span>
                    </Link>

                    <div className="relative my-auto max-w-xl py-8">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-teal-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                            ACCOUNTING, IN FOCUS
                        </div>
                        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                            Clarity in every
                            <span className="block text-teal-300">
                                account you manage.
                            </span>
                        </h1>
                        <p className="mt-3 max-w-lg text-base leading-7 text-slate-300">
                            A thoughtfully organized workspace for your ledger,
                            journal entries, and financial reports.
                        </p>
                    </div>

                    <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
                        <span>Thoughtful tools for better bookkeeping.</span>
                        <span className="flex items-center gap-1.5">
                            <ShieldCheck size={14} className="text-teal-300" />
                            Secure account access
                        </span>
                    </div>
                </aside>

                <section className="flex min-h-screen flex-col px-5 py-4 sm:px-8 sm:py-5 lg:px-12 xl:px-20">
                    <header className="flex items-center justify-between">
                        <Link
                            href={PUBLIC_HREFS.home}
                            aria-label="Accora home"
                            className="flex items-center gap-2.5 lg:invisible"
                        >
                            <BrandMark className="h-8 w-8" />
                            <span className="font-display text-lg font-semibold tracking-tight">
                                Accora
                            </span>
                        </Link>
                        <Button
                            type="button"
                            onClick={toggleTheme}
                            variant="outline"
                            size="icon"
                            className="ml-auto h-10 w-10 rounded-xl text-slate-600 shadow-sm dark:text-slate-300"
                            aria-label={
                                theme === "dark"
                                    ? "Switch to light mode"
                                    : "Switch to dark mode"
                            }
                        >
                            {theme === "dark" ? (
                                <Sun size={17} />
                            ) : (
                                <Moon size={17} />
                            )}
                        </Button>
                    </header>

                    <div className="mx-auto flex w-full max-w-110 flex-1 items-center py-5 sm:py-6">
                        <div className="w-full">
                            <div className="mb-5">
                                <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">
                                    {isLoginView
                                        ? "WELCOME BACK"
                                        : "GET STARTED"}
                                </p>
                                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                                    {isLoginView
                                        ? "Sign in to Accora"
                                        : "Create your account"}
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                    {isLoginView
                                        ? "Use your account details to continue to your workspace."
                                        : "Set up your account and start organizing your finances."}
                                </p>
                            </div>

                            <m.div
                                whileHover={{ y: -2 }}
                                transition={{ duration: 0.18, ease: "easeOut" }}
                                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.28)] sm:p-6 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-black/20"
                            >
                                {errorMessage && (
                                    <div
                                        role="alert"
                                        className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-800 dark:border-rose-900/80 dark:bg-rose-950/40 dark:text-rose-200"
                                    >
                                        {errorMessage}
                                    </div>
                                )}

                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-4"
                                >
                                    {!isLoginView && (
                                        <div className="space-y-1.5">
                                            <Label htmlFor="auth-name">
                                                Full name
                                            </Label>
                                            <Input
                                                id="auth-name"
                                                type="text"
                                                autoComplete="name"
                                                required
                                                value={formData.name}
                                                onChange={(event) =>
                                                    setFormData((current) => ({
                                                        ...current,
                                                        name: event.target
                                                            .value,
                                                    }))
                                                }
                                                placeholder="Your name"
                                                className="h-10 rounded-xl px-3.5"
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-1.5">
                                        <Label htmlFor="auth-email">
                                            Email address
                                        </Label>
                                        <Input
                                            id="auth-email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={formData.email}
                                            onChange={(event) =>
                                                setFormData((current) => ({
                                                    ...current,
                                                    email: event.target.value,
                                                }))
                                            }
                                            placeholder="name@company.com"
                                            className="h-10 rounded-xl px-3.5"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="auth-password">
                                                Password
                                            </Label>
                                            {isLoginView && (
                                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                                    Keep it private
                                                </span>
                                            )}
                                        </div>
                                        <div className="relative">
                                            <Input
                                                id="auth-password"
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                autoComplete={
                                                    isLoginView
                                                        ? "current-password"
                                                        : "new-password"
                                                }
                                                minLength={8}
                                                required
                                                value={formData.password}
                                                onChange={(event) =>
                                                    setFormData((current) => ({
                                                        ...current,
                                                        password:
                                                            event.target.value,
                                                    }))
                                                }
                                                placeholder="Enter your password"
                                                className="h-10 rounded-xl px-3.5 pr-12"
                                            />
                                            <Button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (visible) => !visible,
                                                    )
                                                }
                                                variant="ghost"
                                                size="icon"
                                                className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg text-slate-500"
                                                aria-label={
                                                    showPassword
                                                        ? "Hide password"
                                                        : "Show password"
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={17} />
                                                ) : (
                                                    <Eye size={17} />
                                                )}
                                            </Button>
                                        </div>

                                        {!isLoginView &&
                                            formData.password.length > 0 && (
                                                <div
                                                    className="flex items-center gap-3 pt-1"
                                                    aria-live="polite"
                                                >
                                                    <div
                                                        className="flex h-1.5 flex-1 gap-1"
                                                        aria-hidden="true"
                                                    >
                                                        {[1, 2, 3, 4].map(
                                                            (step) => (
                                                                <span
                                                                    key={step}
                                                                    className={`h-full flex-1 rounded-full ${
                                                                        passwordStrength >=
                                                                        step
                                                                            ? passwordStrength <=
                                                                              1
                                                                                ? "bg-rose-500"
                                                                                : passwordStrength ===
                                                                                    2
                                                                                  ? "bg-amber-500"
                                                                                  : "bg-teal-500"
                                                                            : "bg-slate-200 dark:bg-slate-700"
                                                                    }`}
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        {strengthLabel}
                                                    </span>
                                                </div>
                                            )}
                                    </div>

                                    {!isLoginView && (
                                        <div className="space-y-1.5">
                                            <Label htmlFor="auth-confirm-password">
                                                Confirm password
                                            </Label>
                                            <div className="relative">
                                                <Input
                                                    id="auth-confirm-password"
                                                    type={
                                                        showConfirmPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    autoComplete="new-password"
                                                    minLength={8}
                                                    required
                                                    value={
                                                        formData.confirmPassword
                                                    }
                                                    onChange={(event) =>
                                                        setFormData(
                                                            (current) => ({
                                                                ...current,
                                                                confirmPassword:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    placeholder="Enter your password again"
                                                    className="h-10 rounded-xl px-3.5 pr-12"
                                                />
                                                <Button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword(
                                                            (visible) =>
                                                                !visible,
                                                        )
                                                    }
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg text-slate-500"
                                                    aria-label={
                                                        showConfirmPassword
                                                            ? "Hide confirm password"
                                                            : "Show confirm password"
                                                    }
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeOff size={17} />
                                                    ) : (
                                                        <Eye size={17} />
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {isLoginView && (
                                        <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                                            <Switch
                                                id="remember-me"
                                                checked={rememberMe}
                                                onCheckedChange={setRememberMe}
                                            />
                                            <Label htmlFor="remember-me">
                                                Keep me signed in
                                            </Label>
                                        </div>
                                    )}

                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="h-10 w-full rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                                {isLoginView
                                                    ? "Signing in..."
                                                    : "Creating account..."}
                                            </>
                                        ) : (
                                            <>
                                                {isLoginView
                                                    ? "Sign in"
                                                    : "Create account"}
                                                <ArrowRight size={17} />
                                            </>
                                        )}
                                    </Button>
                                </form>

                                <div className="mt-4 border-t border-slate-200 pt-4 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
                                    {isLoginView
                                        ? "New to Accora?"
                                        : "Already have an account?"}{" "}
                                    <Link
                                        href={
                                            isLoginView
                                                ? AUTH_HREFS.signUp
                                                : AUTH_HREFS.signIn
                                        }
                                        className="font-semibold text-teal-700 underline-offset-4 hover:underline dark:text-teal-300"
                                    >
                                        {isLoginView
                                            ? "Create an account"
                                            : "Sign in"}
                                    </Link>
                                </div>
                            </m.div>

                            <p className="mt-3 text-center text-xs leading-5 text-slate-500 dark:text-slate-500">
                                {isLoginView
                                    ? "Your financial workspace is just a sign-in away."
                                    : "Your account will be ready as soon as registration is complete."}
                            </p>
                        </div>
                    </div>

                    <footer className="flex items-center justify-between gap-4 border-t border-slate-200/80 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
                        <Link
                            href={PUBLIC_HREFS.home}
                            className="hover:text-slate-600 dark:hover:text-slate-300"
                        >
                            Accora
                        </Link>
                        <span className="flex items-center gap-1.5">
                            <ShieldCheck size={14} />
                            Private, secure access
                        </span>
                    </footer>
                </section>
            </div>
        </main>
    );
};

export default AuthPage;
