import { ArrowRight, GraduationCap, HeartHandshake, Layers, ShieldCheck, Cloud, FileCheck2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/data/auth";
import { t } from "@/i18n";
import { TEMPLATE_META, thumbUrl } from "@/pdf/templateMeta";

const FEATURE_ICONS = [ShieldCheck, Layers, Cloud, HeartHandshake];
const STEP_ICONS = [Layers, FileCheck2, ArrowRight];

export default function Home() {
  const { user } = useAuth();
  const start = user ? "/curriculos/novo" : "/login?next=/curriculos/novo";
  const h = t.home;

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" aria-label={t.brand.name}><Logo className="h-9" /></Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-ink/80 md:flex" aria-label={t.nav.menu}>
            <a href="#modelos" className="hover:text-brand-700">{h.navTemplates}</a>
            <a href="#como-funciona" className="hover:text-brand-700">{h.navHow}</a>
            <a href="#sobre" className="hover:text-brand-700">{h.navAbout}</a>
          </nav>
          <div className="flex items-center gap-2">
            {user
              ? <ButtonLink to="/curriculos" variant="dark" size="sm">{t.resumes.title}</ButtonLink>
              : <>
                  <ButtonLink to="/login" variant="outline" size="sm">{h.login}</ButtonLink>
                  <ButtonLink to={start} variant="dark" size="sm" className="hidden sm:inline-flex">{h.start}</ButtonLink>
                </>}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              <ShieldCheck className="size-3.5" aria-hidden /> {h.badge}
            </span>
            <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              {h.title1}<br /><span className="text-brand-600">{h.title2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{h.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink to={start} size="lg">{h.cta} <ArrowRight className="size-5" aria-hidden /></ButtonLink>
              <span className="text-sm text-muted">{h.ctaNote}</span>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              <div className="absolute -inset-4 rounded-[28px] bg-brand-gradient opacity-10" aria-hidden />
              <img
                src="/example.webp" alt={h.exampleAlt} width={760} height={1075} fetchPriority="high"
                className="relative w-full rounded-card border border-line bg-white shadow-soft"
              />
            </div>
          </Reveal>
        </section>

        <section id="modelos" className="border-t border-line bg-card/60 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Reveal>
              <p className="text-sm font-bold uppercase tracking-wide text-brand-600">{h.navTemplates}</p>
              <h2 className="mt-2 max-w-2xl text-3xl font-extrabold sm:text-4xl">{t.gallery.subtitle}</h2>
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {TEMPLATE_META.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.06}>
                  <Link to={start} className="group block rounded-card border border-line bg-card p-3 shadow-soft transition-transform hover:-translate-y-1">
                    <img src={thumbUrl(m.id)} alt={t.templates[m.id].name} width={520} height={735} loading="lazy" className="w-full rounded-field border border-line" />
                    <p className="mt-3 font-bold">{t.templates[m.id].name}</p>
                    <p className="text-sm text-muted">{t.categories[m.category]}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="como-funciona" className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Reveal><h2 className="max-w-xl text-3xl font-extrabold sm:text-4xl">{h.howTitle}</h2></Reveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {h.steps.map((s, i) => {
                const Icon = STEP_ICONS[i];
                return (
                  <Reveal key={s.n} delay={i * 0.06}>
                    <div className="h-full rounded-card border border-line bg-card p-6">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-muted">{s.n}</span>
                        <span className="grid size-10 place-items-center rounded-field bg-brand-50 text-brand-600"><Icon className="size-5" aria-hidden /></span>
                      </div>
                      <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-t border-line py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Reveal><h2 className="max-w-xl text-3xl font-extrabold sm:text-4xl">{h.featuresTitle}</h2></Reveal>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {h.features.map((f, i) => {
                const Icon = FEATURE_ICONS[i];
                return (
                  <Reveal key={f.title} delay={i * 0.05}>
                    <span className="grid size-11 place-items-center rounded-field bg-ink text-white"><Icon className="size-5" aria-hidden /></span>
                    <h3 className="mt-4 font-bold">{f.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section id="sobre" className="border-t border-line bg-card/60 py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal className="flex justify-center lg:justify-start">
              <div className="relative w-full max-w-xs">
                <div className="absolute -inset-3 rounded-[28px] bg-brand-gradient opacity-15" aria-hidden />
                <div className="relative rounded-3xl border border-line bg-card p-3 shadow-soft">
                  <img src="/foto-criador.jpg" alt="Foto do criador do Currículo Direto" width={700} height={700} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-xs font-bold text-white shadow-soft">{h.aboutName}</div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-600"><GraduationCap className="size-4" aria-hidden /> {h.aboutTag}</p>
              <h2 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{h.aboutTitle}</h2>
              <blockquote className="mt-6 rounded-card border border-brand-100 bg-brand-50 p-5 font-medium leading-snug">{h.aboutQuote}</blockquote>
              <div className="mt-6 space-y-4 leading-relaxed text-muted">{h.aboutP.map((p) => <p key={p}>{p}</p>)}</div>
            </Reveal>
          </div>
        </section>

        <section className="px-4 pb-20 pt-4">
          <Reveal>
            <div className="mx-auto max-w-6xl rounded-modal bg-brand-900 px-6 py-14 text-center text-white">
              <h2 className="text-2xl font-extrabold sm:text-3xl">{h.finalTitle}</h2>
              <p className="mt-2 text-white/80">{h.finalText}</p>
              <ButtonLink to={start} size="lg" className="mt-7 !bg-white !text-brand-900 hover:!bg-brand-50 !bg-none">{h.finalCta} <ArrowRight className="size-5" aria-hidden /></ButtonLink>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} {t.brand.name}</span>
          <span>{h.footer}</span>
        </div>
      </footer>
    </div>
  );
}
