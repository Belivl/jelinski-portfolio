import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

/**
 * Admin auth backed by Convex sessions (see convex/auth.ts).
 * The password is checked server-side; the client only ever holds a session
 * token, which every admin mutation receives as `token` and re-validates.
 */
interface AuthContextType {
  /** Session token to pass as `token` to admin mutations ("" when logged out). */
  token: string;
  isAdmin: boolean;
  /** True while a stored token is being validated with the server. */
  isChecking: boolean;
  login: (password: string, remember?: boolean) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "adminSessionToken";
// Pre-session-auth keys; one stored the plaintext password. Purge them.
const LEGACY_KEYS = ["adminSession", "savedAdminKey"];

function readStoredToken(): string {
  try {
    for (const k of LEGACY_KEYS) localStorage.removeItem(k);
    sessionStorage.removeItem("CARDS_ADMIN_KEY");
    return localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function clearStoredToken() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string>(readStoredToken);
  const loginAction = useAction(api.auth.login);
  const logoutMutation = useMutation(api.auth.logout);
  const isValid = useQuery(api.auth.validateSession, token ? { token } : "skip");

  // Forget stored tokens the server no longer accepts (expired / revoked).
  // isAdmin below is already false in that case, so no state update is needed.
  useEffect(() => {
    if (token && isValid === false) clearStoredToken();
  }, [token, isValid]);

  const login = useCallback(
    async (password: string, remember: boolean = true) => {
      const newToken = await loginAction({ password });
      if (!newToken) return false;
      try {
        clearStoredToken();
        (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, newToken);
      } catch (e) {
        console.error("Storage error", e);
      }
      setToken(newToken);
      return true;
    },
    [loginAction],
  );

  const logout = useCallback(() => {
    if (token) void logoutMutation({ token }).catch(() => {});
    clearStoredToken();
    setToken("");
  }, [token, logoutMutation]);

  const isAdmin = !!token && isValid === true;
  const isChecking = !!token && isValid === undefined;

  return (
    <AuthContext.Provider value={{ token, isAdmin, isChecking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
