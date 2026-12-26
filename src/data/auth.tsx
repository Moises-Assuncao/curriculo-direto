import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  EmailAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, deleteUser, onAuthStateChanged,
  reauthenticateWithCredential, reauthenticateWithPopup, sendPasswordResetEmail, signInWithEmailAndPassword,
  signInWithPopup, signOut as fbSignOut, type User,
} from "firebase/auth";
import type { AppUser } from "@/domain/types";
import { t } from "@/i18n";
import { repo } from ".";
import { firebaseAuth, isFirebaseConfigured } from "./firebase";

export interface AuthApi {
  user: AppUser | null;
  /** false enquanto o app ainda descobre se há alguém logado. */
  ready: boolean;
  /** Em modo local não existe login de verdade. */
  isLocal: boolean;
  /** Se a conta é de e-mail e senha (precisa da senha para excluir). */
  hasPassword: boolean;
  signInGoogle(): Promise<void>;
  signInEmail(email: string, password: string): Promise<void>;
  signUpEmail(email: string, password: string): Promise<void>;
  sendReset(email: string): Promise<void>;
  signOut(): Promise<void>;
  deleteAccount(password?: string): Promise<void>;
}

const AuthContext = createContext<AuthApi | null>(null);

const LOCAL_KEY = "curriculo-direto:v2:local-user";
const LOCAL_USER: AppUser = { uid: "local", name: "Modo de teste", email: null, photoURL: null };

const toAppUser = (u: User): AppUser => ({ uid: u.uid, name: u.displayName, email: u.email, photoURL: u.photoURL });

export function authErrorMessage(err: unknown): string {
  const code = typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : "";
  return t.login.errors[code] ?? t.login.errors.default;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [ready, setReady] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);

  useEffect(() => {
    if (!firebaseAuth) {
      setUser(localStorage.getItem(LOCAL_KEY) ? LOCAL_USER : null);
      setReady(true);
      return;
    }
    return onAuthStateChanged(firebaseAuth, (u) => {
      setUser(u ? toAppUser(u) : null);
      setHasPassword(Boolean(u?.providerData.some((p) => p.providerId === "password")));
      setReady(true);
    });
  }, []);

  const loginLocal = useCallback(async () => {
    localStorage.setItem(LOCAL_KEY, "1");
    setUser(LOCAL_USER);
  }, []);

  const api = useMemo<AuthApi>(() => ({
    user, ready, isLocal: !isFirebaseConfigured, hasPassword,

    async signInGoogle() {
      if (!firebaseAuth) return loginLocal();
      await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
    },
    async signInEmail(email, password) {
      if (!firebaseAuth) return loginLocal();
      await signInWithEmailAndPassword(firebaseAuth, email, password);
    },
    async signUpEmail(email, password) {
      if (!firebaseAuth) return loginLocal();
      await createUserWithEmailAndPassword(firebaseAuth, email, password);
    },
    async sendReset(email) {
      if (!firebaseAuth) return;
      await sendPasswordResetEmail(firebaseAuth, email);
    },
    async signOut() {
      if (!firebaseAuth) { localStorage.removeItem(LOCAL_KEY); setUser(null); return; }
      await fbSignOut(firebaseAuth);
    },
    async deleteAccount(password) {
      if (!firebaseAuth) {
        if (user) await repo.removeAll(user.uid);
        localStorage.removeItem(LOCAL_KEY);
        setUser(null);
        return;
      }
      const current = firebaseAuth.currentUser;
      if (!current) return;
      // A exclusão exige login recente: confirma a identidade antes de apagar qualquer coisa.
      if (current.providerData.some((p) => p.providerId === "password") && current.email) {
        await reauthenticateWithCredential(current, EmailAuthProvider.credential(current.email, password ?? ""));
      } else {
        await reauthenticateWithPopup(current, new GoogleAuthProvider());
      }
      await repo.removeAll(current.uid);
      await deleteUser(current);
    },
  }), [user, ready, hasPassword, loginLocal]);

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
