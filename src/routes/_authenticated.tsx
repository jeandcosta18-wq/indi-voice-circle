import { createFileRoute, Link, Navigate, Outlet, useLocation } from "@tanstack/react-router";
import { ArrowLeft, Home, UserRound } from "lucide-react";
import { LanguageSelect } from "@/components/indi/LanguagePicker";
import { Logo } from "@/components/indi/Logo";
import { ReminderWatcher } from "@/components/indi/ReminderWatcher";
import { setLanguage, useCurrent, useHydrated, useT } from "@/lib/store";

export const Route = createFileRoute("/_authenticated")({
  component: AppLayout,
});

function AppLayout() {
  const hydrated = useHydrated();
  const { user, lang } = useCurrent();
  const t = useT();
  const { pathname } = useLocation();

  if (!hydrated) {
    return <div className="flex min-h-screen items-center justify-center text-xl text-muted-foreground">INDI YOU…</div>;
  }
  if (!user) return <Navigate to="/" />;

  const onDashboard = pathname === "/dashboard";

  return (
    <div className="min-h-screen pb-10">
      <header className="sticky top-0 z-20 border-b-2 border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          {onDashboard ? (
            <Link to="/dashboard" className="flex min-w-0 items-center gap-2" aria-label={t("home")}>
              <Logo className="size-10 shrink-0" />
              <span className="truncate text-xl font-bold text-primary">{t("appName")}</span>
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="inline-flex min-h-12 items-center gap-1 rounded-xl bg-secondary px-3 text-lg font-bold text-secondary-foreground"
            >
              <ArrowLeft className="size-6" />
              <Home className="size-6" />
              <span className="hidden sm:inline">{t("home")}</span>
            </Link>
          )}
          <div className="ml-auto flex items-center gap-2">
            <LanguageSelect value={lang} onChange={setLanguage} label={t("language")} />
            <Link
              to="/profile"
              aria-label={t("profile")}
              className="inline-flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground"
            >
              <UserRound className="size-6" />
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
        <Outlet />
      </main>
      <ReminderWatcher />
    </div>
  );
}
