import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogIn, Sparkles, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { BigButton, Card, Field, TextInput } from "@/components/indi/Field";
import { LanguagePicker } from "@/components/indi/LanguagePicker";
import { Logo } from "@/components/indi/Logo";
import { Notice } from "@/components/indi/VoiceNotice";
import { demoLogin, login, setLanguage, useCurrent, useHydrated, useT } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INDI YOU — Log in" },
      { name: "description", content: "Log in to INDI YOU, your voice-first personal companion." },
      { property: "og:title", content: "INDI YOU — Your Personal Companion" },
      { property: "og:description", content: "Voice-first assistant for senior citizens in India." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const t = useT();
  const { lang, user } = useCurrent();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && user) navigate({ to: "/dashboard" });
  }, [hydrated, user, navigate]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return setError(t("required"));
    if (login(query)) navigate({ to: "/dashboard" });
    else setError(t("notFound"));
  };

  return (
    <main className="mx-auto min-h-screen max-w-xl space-y-6 px-4 py-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <Logo className="size-20" />
        <h1 className="text-4xl font-bold tracking-tight text-primary">{t("appName")}</h1>
        <p className="text-xl text-muted-foreground">{t("tagline")}</p>
      </header>

      {hydrated && (
        <>
          <Card className="space-y-3">
            <h2 className="text-xl font-bold">{t("chooseLanguage")}</h2>
            <LanguagePicker value={lang} onChange={setLanguage} />
          </Card>

          <Card className="space-y-4">
            <h2 className="text-2xl font-bold">{t("login")}</h2>
            <form onSubmit={submit} className="space-y-4">
              <Field label={t("nameOrMobile")} error={error || undefined}>
                <TextInput
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setError("");
                  }}
                  autoComplete="name"
                />
              </Field>
              <BigButton type="submit" className="w-full">
                <LogIn /> {t("login")}
              </BigButton>
            </form>
            <BigButton variant="teal" className="w-full" onClick={() => { demoLogin(lang); navigate({ to: "/dashboard" }); }}>
              <Sparkles /> {t("demoLogin")}
            </BigButton>
          </Card>

          <Card className="space-y-3 text-center">
            <p className="text-lg">{t("newHere")}</p>
            <Link
              to="/register"
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary bg-card text-lg font-bold text-primary"
            >
              <UserPlus className="size-6" /> {t("register")}
            </Link>
          </Card>

          <Notice>{t("demoAuthNote")}</Notice>
        </>
      )}
    </main>
  );
}
