import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Logo } from "@/components/ui/Logo";
import { authErrorMessage, useAuth } from "@/data/auth";
import { t } from "@/i18n";

const schema = z.object({
  email: z.string().min(1, "Informe seu e-mail.").pipe(z.email("Esse e-mail não parece válido.")),
  password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres."),
});
type Form = z.infer<typeof schema>;

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.7 18.9 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6.1 29.6 4 24 4 16 4 9.1 8.5 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.6C29.6 35.1 26.9 36 24 36c-5.3 0-9.7-3.1-11.3-7.6l-6.6 5.1C9 39.4 15.9 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.7l6.6 5.6C41.6 36 44 30.7 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  );
}

export default function Login() {
  const { user, ready, isLocal, signInGoogle, signInEmail, signUpEmail, sendReset } = useAuth();
  const [params] = useSearchParams();
  const next = params.get("next")?.startsWith("/") ? params.get("next")! : "/curriculos";
  const [mode, setMode] = useState<"providers" | "signin" | "signup">("providers");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });

  if (ready && user) return <Navigate to={next} replace />;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setMessage(null);
    try { await fn(); } catch (e) { setMessage({ tone: "error", text: authErrorMessage(e) }); }
    setBusy(false);
  };

  const onSubmit = (v: Form) => run(() => (mode === "signup" ? signUpEmail(v.email, v.password) : signInEmail(v.email, v.password)));

  const forgot = () => {
    const email = getValues("email");
    if (!email) return setMessage({ tone: "error", text: t.login.resetNeedsEmail });
    void run(async () => { await sendReset(email); setMessage({ tone: "ok", text: t.login.resetSent }); });
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 flex justify-center" aria-label={t.brand.name}><Logo className="h-10" /></Link>
        <div className="rounded-modal border border-line bg-card p-6 shadow-soft">
          <h1 className="text-xl font-extrabold">{mode === "signup" ? t.login.titleSignUp : t.login.title}</h1>
          {isLocal ? <p className="mt-2 rounded-field bg-brand-50 p-2 text-xs text-brand-700">Modo de teste local: nada é enviado para a nuvem.</p> : null}

          {mode === "providers" ? (
            <div className="mt-5 space-y-3">
              <Button variant="outline" size="lg" className="w-full" onClick={() => run(signInGoogle)} loading={busy}>
                <GoogleIcon /> {t.login.google}
              </Button>
              <Button variant="ghost" size="lg" className="w-full" onClick={() => setMode("signin")}>
                <Mail className="size-5" aria-hidden /> {t.login.email}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
              <Field label={t.login.emailLabel} type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
              <Field label={t.login.passwordLabel} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} error={errors.password?.message} {...register("password")} />
              <Button type="submit" size="lg" className="w-full" loading={busy}>{mode === "signup" ? t.login.submitSignUp : t.login.submitSignIn}</Button>
              {mode === "signin" ? <button type="button" onClick={forgot} className="w-full text-center text-sm font-semibold text-brand-700 hover:underline">{t.login.forgot}</button> : null}
              <p className="text-center text-sm text-muted">
                {mode === "signin" ? t.login.noAccount : t.login.haveAccount}{" "}
                <button type="button" className="font-semibold text-brand-700 hover:underline" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(null); }}>
                  {mode === "signin" ? t.login.signUp : t.login.signIn}
                </button>
              </p>
              <button type="button" onClick={() => { setMode("providers"); setMessage(null); }} className="w-full text-center text-sm text-muted hover:underline">{t.login.backToProviders}</button>
            </form>
          )}

          {message ? <p role={message.tone === "error" ? "alert" : "status"} className={`mt-4 text-sm ${message.tone === "error" ? "text-danger" : "text-brand-700"}`}>{message.text}</p> : null}
        </div>
      </div>
    </div>
  );
}
