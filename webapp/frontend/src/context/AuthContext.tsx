'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

type AppRole = 'staff' | 'supervisor';

interface UserProfile {
    id: string;
    email: string;
    username: string;
    display_name: string;
    role: AppRole;
    first_login: boolean;
}

interface AuthContextType {
    user: UserProfile | null;
    session: Session | null;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
    loading: boolean;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    signIn: async () => ({ error: 'Auth provider not ready.' }),
    logout: async () => undefined,
    isAuthenticated: false,
    loading: true,
    refreshProfile: async () => undefined,
});

type ProfileRow = {
    id: string;
    username: string;
    display_name: string;
    role: AppRole;
    first_login: boolean;
};

function toUserProfile(authUser: SupabaseUser, profile: ProfileRow | null): UserProfile {
    const fallbackUsername = authUser.email?.split('@')[0] ?? 'user';
    return {
        id: authUser.id,
        email: authUser.email ?? '',
        username: profile?.username ?? fallbackUsername,
        display_name: profile?.display_name ?? fallbackUsername,
        role: profile?.role ?? 'staff',
        first_login: profile?.first_login ?? true,
    };
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    const loadProfile = useCallback(async (authUser: SupabaseUser): Promise<UserProfile> => {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, username, display_name, role, first_login')
            .eq('id', authUser.id)
            .maybeSingle<ProfileRow>();

        if (error) {
            console.error('Failed to load profile:', error.message);
            return toUserProfile(authUser, null);
        }

        return toUserProfile(authUser, data);
    }, []);

    const syncFromSession = useCallback(async (nextSession: Session | null) => {
        setSession(nextSession);

        if (!nextSession?.user) {
            setUser(null);
            setLoading(false);
            return;
        }

        const profile = await loadProfile(nextSession.user);
        setUser(profile);
        setLoading(false);
    }, [loadProfile]);

    useEffect(() => {
        const boot = async () => {
            const { data, error } = await supabase.auth.getSession();
            if (error) {
                console.error('Failed to get session:', error.message);
            }
            await syncFromSession(data.session);
        };

        void boot();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            void syncFromSession(nextSession);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [syncFromSession]);

    useEffect(() => {
        if (loading) {
            return;
        }

        if (!user && pathname !== '/login') {
            router.replace('/login');
            return;
        }

        if (user && pathname === '/login') {
            router.replace('/');
        }
    }, [loading, pathname, router, user]);

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            return { error: error.message };
        }
        return { error: null };
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error('Sign out failed:', error.message);
        }
        router.replace('/login');
    };

    const refreshProfile = async () => {
        if (!session?.user) {
            setUser(null);
            return;
        }
        const profile = await loadProfile(session.user);
        setUser(profile);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                session,
                signIn,
                logout,
                isAuthenticated: !!user,
                loading,
                refreshProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
