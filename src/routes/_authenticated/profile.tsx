import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bell, LogOut, Save, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BigButton, Card, Field, TextInput } from "@/components/indi/Field";
import { LanguagePicker } from "@/components/indi/LanguagePicker";
import { PageTitle } from "@/components/indi/PageTitle";
import { Notice } from "@/components/indi/VoiceNotice";
import { DICTS, TKEYS } from "@/lib/i18n";
import { logout, setKokOverrides, setLanguage, updateProfile, useCurrent, useT } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — INDI YOU" },
      { name: "description", content: "Edit your profile, language and Konkani phrases." },
      { property: "og:title", content: "Profile — INDI YOU" },
      { property: "og:description", content: "Edit your profile, language and Konkani phrases." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const t = useT();
  const { user, lang, state } = useCurrent();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [age, setAge] = useState(String(user?.age ?? ""));
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [errors, setErrors] = useState<{ name?: string; age?: string }>({});
  const [perm, setPerm] = useState<string>("unsupported");
  const [kok, setKok] = useState<Record<string, string>>(state.kokOverrides);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if ("Notification" in window) setPerm(Notification.permission);
  }, []);

  const save = () => {
    const e: { name?: string; age?: string } = {};
    if (!name.trim()) e.name = t("required");
    const n = Number(age);
    if (!Number.isInteger(n) || n < 1 || n > 120) e.age = t("invalidAge");
    setErrors(e);
    if (e.name || e.age) return;
    updateProfile({ name: name.trim(), age: n, phone: phone.trim() });
    toast.success(t("saved"));
  };

  const keys = TKEYS.filter((k) => !filter || k.includes(filter) || DICTS.en[k].toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <PageTitle icon={UserRound} title={t("editProfile")} />
      <Card className="space-y-4">
        <Field label={t("fullName")} error={errors.name}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={t("age")} error={errors.age}>
          <TextInput type="number" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
        </Field>
        <Field label={`${t("mobile")} (${t("optional")})`}>
          <TextInput type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <BigButton className="w-full" onClick={save}>
          <Save /> {t("save")}
        </BigButton>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("language")}</h2>
        <LanguagePicker value={lang} onChange={setLanguage} />
      </Card>

      <Card className="space-y-3">
        {perm === "granted" ? (
          <p className="text-lg font-semibold">✓ {t("notificationsOn")}</p>
        ) : perm !== "unsupported" ? (
          <BigButton variant="outline" className="w-full" onClick={() => Notification.requestPermission().then(setPerm)}>
            <Bell /> {t("enableNotifications")}
          </BigButton>
        ) : null}
        <Notice>{t("bgNote")}</Notice>
      </Card>

      <Card className="space-y-3">
        <details>
          <summary className="min-h-12 cursor-pointer text-xl font-bold">{t("editKonkani")}</summary>
          <div className="mt-3 space-y-3">
            <p className="text-base text-muted-foreground">{t("editKonkaniHint")}</p>
            <TextInput placeholder="Search / शोधात" value={filter} onChange={(e) => setFilter(e.target.value)} />
            <div className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
              {keys.map((k) => (
                <label key={k} className="block space-y-1">
                  <span className="text-sm text-muted-foreground">{DICTS.en[k]}</span>
                  <TextInput
                    className="h-12 text-base"
                    placeholder={DICTS.kok[k]}
                    value={kok[k] ?? ""}
                    onChange={(e) => setKok({ ...kok, [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <BigButton className="w-full" onClick={() => { setKokOverrides(kok); toast.success(t("saved")); }}>
              <Save /> {t("save")}
            </BigButton>
          </div>
        </details>
      </Card>

      <BigButton variant="outline" className="w-full border-destructive text-destructive" onClick={() => { logout(); navigate({ to: "/" }); }}>
        <LogOut /> {t("logout")}
      </BigButton>
      <Notice>{t("demoAuthNote")}</Notice>
    </>
  );
}
