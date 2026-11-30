import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  AppRole,
  PrivacyPreferences,
  ProfileRecord,
  UserSettingsRecord,
} from '@/types/levelup';

interface SignUpParams {
  email: string;
  password: string;
  fullName: string;
  username?: string;
}

interface UpdateProfileParams {
  full_name?: string;
  username?: string;
  bio?: string;
  timezone?: string;
  privacy_preferences?: PrivacyPreferences;
}

interface UpdateSettingsParams {
  theme?: 'dark' | 'light';
  daily_dsa_target?: number;
  weekly_learning_target_hours?: number;
  email_notifications?: boolean;
  reminder_notifications?: boolean;
}

interface AuthContextValue {
  isConfigured: boolean;
  session: Session | null;
  user: User | null;
  profile: ProfileRecord | null;
  settings: UserSettingsRecord | null;
  role: AppRole;
  isAdmin: boolean;
  loading: boolean;
  isPasswordRecovery: boolean;
  sessionExpired: boolean;
  clearSessionExpired: () => void;
  signUp: (params: SignUpParams) => Promise<{
    error: AuthError | null;
    needsEmailVerification: boolean;
  }>;
  signInWithPassword: (
    email: string,
    password: string
  ) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<{ error: AuthError | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: AuthError | null }>;
  resendVerificationEmail: (email: string) => Promise<{ error: AuthError | null }>;
  refreshAccountData: () => Promise<void>;
  updateProfile: (updates: UpdateProfileParams) => Promise<{ error: string | null }>;
  uploadAvatar: (file: File) => Promise<{ url: string | null; error: string | null }>;
  updateSettings: (updates: UpdateSettingsParams) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [settings, setSettings] = useState<UserSettingsRecord | null>(null);
  const [role, setRole] = useState<AppRole>('user');
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const hadAuthenticatedSession = useRef(false);
  const manualSignOut = useRef(false);

  const loadAccountData = useCallback(async (uid: string) => {
    if (!supabase) return;

    const [profileRes, roleRes, settingsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', uid).maybeSingle(),
      supabase.from('user_settings').select('*').eq('user_id', uid).maybeSingle(),
    ]);

    if (profileRes.data) {
      setProfile(profileRes.data as ProfileRecord);
    }
    if (roleRes.data?.role === 'admin') {
      setRole('admin');
    } else {
      setRole('user');
    }
    if (settingsRes.data) {
      setSettings(settingsRes.data as UserSettingsRecord);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!active) return;
        if (error) {
          setSession(null);
          setUser(null);
          setLoading(false);
          return;
        }
        const currentSession = data.session;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          hadAuthenticatedSession.current = true;
          await loadAccountData(currentSession.user.id);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!active) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (event === 'SIGNED_OUT') {
        if (hadAuthenticatedSession.current && !manualSignOut.current) {
          setSessionExpired(true);
        }
        hadAuthenticatedSession.current = false;
        manualSignOut.current = false;
        setSession(null);
        setUser(null);
        setProfile(null);
        setSettings(null);
        setRole('user');
        setLoading(false);
        return;
      }

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        hadAuthenticatedSession.current = true;
        setSessionExpired(false);
        await loadAccountData(nextSession.user.id);
      } else {
        setProfile(null);
        setSettings(null);
        setRole('user');
      }

      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadAccountData]);

  const clearSessionExpired = useCallback(() => setSessionExpired(false), []);

  const signUp = useCallback(
    async ({ email, password, fullName, username }: SignUpParams) => {
      if (!supabase) {
        return {
          error: {
            message: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
          } as AuthError,
          needsEmailVerification: false,
        };
      }

      const redirectTo = `${window.location.origin}/login`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: fullName.trim(),
            username: username?.trim() || undefined,
          },
        },
      });

      const needsEmailVerification = Boolean(!error && data.user && !data.session);
      return { error, needsEmailVerification };
    },
    []
  );

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return {
        error: {
          message: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        } as AuthError,
      };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      return {
        error: {
          message: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        } as AuthError,
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
    return { error };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    manualSignOut.current = true;
    await supabase.auth.signOut();
  }, []);

  const resetPasswordForEmail = useCallback(async (email: string) => {
    if (!supabase) {
      return {
        error: {
          message: 'Supabase is not configured.',
        } as AuthError,
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!supabase) {
      return {
        error: {
          message: 'Supabase is not configured.',
        } as AuthError,
      };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (!error) {
      setIsPasswordRecovery(false);
    }
    return { error };
  }, []);

  const resendVerificationEmail = useCallback(async (email: string) => {
    if (!supabase) {
      return {
        error: {
          message: 'Supabase is not configured.',
        } as AuthError,
      };
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    return { error };
  }, []);

  const refreshAccountData = useCallback(async () => {
    if (user?.id) {
      await loadAccountData(user.id);
    }
  }, [user?.id, loadAccountData]);

  const updateProfile = useCallback(
    async (updates: UpdateProfileParams) => {
      if (!supabase || !user) {
        return { error: 'Not authenticated.' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select('*')
        .single();

      if (error) {
        return { error: error.message };
      }

      setProfile(data as ProfileRecord);
      return { error: null };
    },
    [user]
  );

  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!supabase || !user) {
        return { url: null, error: 'Not authenticated.' };
      }

      const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        return { url: null, error: 'Please upload a PNG, JPG, or WEBP image.' };
      }
      if (file.size > 2 * 1024 * 1024) {
        return { url: null, error: 'Avatar must be 2 MB or smaller.' };
      }

      const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
      const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        return { url: null, error: uploadError.message };
      }

      const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const avatarUrl = publicUrlData.publicUrl;

      const { data: updatedProfile, error: updateErr } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', user.id)
        .select('*')
        .single();

      if (updateErr) {
        return { url: null, error: updateErr.message };
      }

      setProfile(updatedProfile as ProfileRecord);
      return { url: avatarUrl, error: null };
    },
    [user]
  );

  const updateSettings = useCallback(
    async (updates: UpdateSettingsParams) => {
      if (!supabase || !user) {
        return { error: 'Not authenticated.' };
      }

      const { data, error } = await supabase
        .from('user_settings')
        .upsert({ user_id: user.id, ...updates }, { onConflict: 'user_id' })
        .select('*')
        .single();

      if (error) {
        return { error: error.message };
      }

      setSettings(data as UserSettingsRecord);
      return { error: null };
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        session,
        user,
        profile,
        settings,
        role,
        isAdmin: role === 'admin',
        loading,
        isPasswordRecovery,
        sessionExpired,
        clearSessionExpired,
        signUp,
        signInWithPassword,
        signInWithGoogle,
        signOut,
        resetPasswordForEmail,
        updatePassword,
        resendVerificationEmail,
        refreshAccountData,
        updateProfile,
        uploadAvatar,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
