"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { authClient } from "@/lib/auth-client";
import type { User } from "@/lib/types";

interface AuthContextValue {
    user: User | null;
    setUser: (user: User | null) => void;
    logout: () => Promise<void>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const { data: session, isPending } = authClient.useSession();
    const [userOverride, setUserOverride] = useState<User | null>(null);

    const sessionEmail = session?.user?.email;
    const sessionName = session?.user?.name;
    const sessionUser = useMemo<User | null>(() => {
        if (!sessionEmail) return null;
        return {
            name: sessionName || sessionEmail,
            email: sessionEmail,
            role: "Administrator",
        };
    }, [sessionEmail, sessionName]);

    const user = sessionUser ? (userOverride ?? sessionUser) : null;
    const setUser = useCallback((nextUser: User | null) => {
        setUserOverride(nextUser);
    }, []);
    const logout = useCallback(async () => {
        try {
            const { error } = await authClient.signOut();
            if (error) throw new Error(error.message || "Sign out failed.");
        } finally {
            setUserOverride(null);
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, setUser, logout, isLoading: isPending }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextValue => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return ctx;
};
