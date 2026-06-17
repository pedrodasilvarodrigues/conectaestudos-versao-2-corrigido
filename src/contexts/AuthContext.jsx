import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { currentStudent } from "../data/mockData.js";
import { supabase } from "../lib/supabase.js";

const AuthContext = createContext(null);
const DEMO_SESSION_KEY = "conectaestudos-demo-session";

function demoProfile() {
  return {
    id: currentStudent.id,
    full_name: currentStudent.name,
    username: currentStudent.handle.replace("@", ""),
    grade: currentStudent.grade,
    school_name: currentStudent.school,
    academic_goal: currentStudent.goal,
    avatar_url: currentStudent.avatar,
    cover_url: currentStudent.cover
  };
}

function demoSession(email = "demo@conectaestudos.local") {
  return {
    user: {
      id: currentStudent.id,
      email
    }
  };
}

function isNetworkLikeError(error) {
  const message = String(error?.message || error || "").toLowerCase();
  return /failed to fetch|network|load failed|fetch|supabase|auth/.test(message);
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(userId) {
    if (!supabase || !userId) {
      setProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (!error) setProfile(data);
    return data;
  }

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      if (!supabase) {
        const storedDemo = localStorage.getItem(DEMO_SESSION_KEY);
        if (storedDemo) {
          setSession(demoSession(storedDemo));
          setProfile(demoProfile());
        }
        setLoading(false);
        return;
      }

      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        if (data.session) {
          setSession(data.session);
          await loadProfile(data.session.user?.id);
        } else {
          const storedDemo = localStorage.getItem(DEMO_SESSION_KEY);
          if (storedDemo) {
            setSession(demoSession(storedDemo));
            setProfile(demoProfile());
          } else {
            setSession(null);
            setProfile(null);
          }
        }
      } catch {
        const storedDemo = localStorage.getItem(DEMO_SESSION_KEY);
        if (storedDemo) {
          setSession(demoSession(storedDemo));
          setProfile(demoProfile());
        }
      }
      setLoading(false);
    }

    bootstrap();

    const { data: listener } = supabase
      ? supabase.auth.onAuthStateChange(async (_event, nextSession) => {
          setSession(nextSession);
          await loadProfile(nextSession?.user?.id);
          setLoading(false);
        })
      : { data: null };

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  async function signIn(email, password) {
    if (email === "demo@conectaestudos.local" || !supabase) {
      localStorage.setItem(DEMO_SESSION_KEY, email);
      setSession(demoSession(email));
      setProfile(demoProfile());
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (error) {
      if (!isNetworkLikeError(error)) throw error;
      localStorage.setItem(DEMO_SESSION_KEY, email);
      setSession(demoSession(email));
      setProfile(demoProfile());
    }
  }

  async function signUp({ email, password, fullName, educationStage, grade, schoolName, academicGoal }) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          education_stage: educationStage,
          grade,
          school_name: schoolName,
          academic_goal: academicGoal
        }
      }
    });
    if (error) throw error;
  }

  async function signOut() {
    localStorage.removeItem(DEMO_SESSION_KEY);
    setSession(null);
    setProfile(null);
    if (supabase) await supabase.auth.signOut();
  }

  async function resetPassword(email) {
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`
    });
    if (error) throw error;
  }

  async function updatePassword(password) {
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  }

  const value = useMemo(
    () => ({
      user: session?.user || null,
      session,
      profile,
      loading,
      isAuthenticated: Boolean(session?.user),
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile: () => loadProfile(session?.user?.id)
    }),
    [session, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
