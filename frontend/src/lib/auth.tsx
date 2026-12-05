import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, closeSession, errorText, openSession, signedIn, subscribe, type AccountData } from "./api";

export type Account = { name: string; email: string; initials: string };
type AuthValue = {
  account: Account | null;
  login: (mode: "login" | "register", details: { name?: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  notice: string;
};
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => subscribe(() => { if (!signedIn()) setAccount(null); }), []);
  async function login(mode: "login" | "register", details: { name?: string; email: string; password: string }) {
    setNotice("");
    await openSession(mode, details.email.trim(), details.password, details.name?.trim());
    try {
      const { data } = await api<AccountData>("/profile");
      const name = data.displayName || data.email.split("@")[0].replace(/[._-]+/g, " ");
      setAccount({ email: data.email, name, initials: name.slice(0, 2).toUpperCase() });
    } catch (error) {
      await closeSession().catch(() => {});
      throw error;
    }
  }
  async function logout() {
    try { await closeSession(); }
    catch (error) { setNotice("Signed out of this browser. " + errorText(error)); }
    finally { setAccount(null); }
  }
  return <AuthContext.Provider value={{ account, login, logout, notice }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is required.");
  return value;
}
