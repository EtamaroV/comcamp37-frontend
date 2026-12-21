"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { authClient, Session } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { isMockMode } from "@/lib/mock-config";
import { useMock } from "./MockContext";

interface UserContextType {
    session: Session["session"] | null;
    user: Session["user"] | null;
    isLoading: boolean;
    error: Error | null;
    signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

    const MockUserProvider = ({ children }: { children: ReactNode }) => {
        const router = useRouter();
        const mock = useMock();

        const handleSignOut = async () => {
                if (mock) {
                    console.log("Mock: Signing out...");
                    mock.setLoggedIn(false);
                }
                router.refresh();
            };

            const value: UserContextType = {
                session: mock?.state.isLoggedIn
                    ? ({ id: "mock-session", expiresAt: mock.getCurrentTime() } as unknown as Session["session"])
                    : null,
                user: mock?.state.isLoggedIn ? (mock.state.user as unknown as Session["user"]) : null,
                isLoading: !mock?.isHydrated,
                error: null,
                signOut: handleSignOut,
            };

            return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
        };

        const RealUserProvider = ({ children }: { children: ReactNode }) => {
            const { data, isPending, error } = authClient.useSession();
            const router = useRouter();

            const handleSignOut = async () => {
                try {
                    await authClient.signOut();
                    router.refresh();
                } catch (err) {
                    console.error("Sign out failed", err);
                }
            };

                const value: UserContextType = {
                    session: data?.session || null,
                    user: data?.user || null,
                    isLoading: isPending,
                    error: error || null,
                    signOut: handleSignOut,
                };

                return<UserContext.Provider value={ value } > { children }</UserContext.Provider >;
            };

            export const UserProvider = ({ children }: { children: ReactNode }) => {
                if (isMockMode) {
                    return <MockUserProvider>{children}</MockUserProvider>;
                }
                return <RealUserProvider>{children}</RealUserProvider>;
            };

            export const useUser = () => {
                const context = useContext(UserContext);

                if (context === undefined) {
                    throw new Error("useUser must be used within a UserProvider");
                }

                return context;
            };