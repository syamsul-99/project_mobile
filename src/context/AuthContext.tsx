import { Session } from "@supabase/supabase-js";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";
import { supabase } from "../lib/supabase";

type AuthContextType = {
  session: Session | null;
  isLoading: boolean;
  userName: string;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  isLoading: true,
  userName: "Pengguna",
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Ambil sesi saat aplikasi pertama kali dibuka
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoading(false);
    });

    // Dengarkan perubahan status autentikasi secara real-time
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      },
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ session, isLoading, userName: getDisplayName(session) }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Username diambil dari metadata saat sign up, fallback ke bagian depan email.
export function getDisplayName(session: Session | null): string {
  const user = session?.user;
  return (
    (user?.user_metadata?.username as string | undefined)?.trim() ||
    user?.email?.split("@")[0] ||
    "Pengguna"
  );
}

export const useAuth = () => useContext(AuthContext);