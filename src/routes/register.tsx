import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { FamilyEditor } from "@/components/indi/FamilyEditor";
import { BigButton, Card, Field, TextInput } from "@/components/indi/Field";
import { LanguagePicker } from "@/components/indi/LanguagePicker";
import { Notice } from "@/components/indi/VoiceNotice";
import { registerUser, setLanguage, useCurrent, useHydrated, useT, type FamilyMember } from "@/lib/store";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — INDI YOU" },
      { name: "description", content: "Create your INDI YOU profile and add your family members." },
      { property: "og:title", content: "Register — INDI YOU" },
      { property: "og:description", content: "Create your INDI YOU profile and add your family members." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Register,
});

function Register() {
  const t = useT();
  const { lang } = useCurrent();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [errors, setErrors] = useState<{ name?: string; age?: string }>({});

  const next = () => {
    const e: { name?: string; age?: string } = {};
    if (!name.trim()) e.name = t("required");
    const n = Number(age);
    if (!Number.isInteger(n) || n < 1 || n > 120) e.age = t("invalidAge");
    setErrors(e);
    if (!e.name && !e.age) setStep(2);
  };

  const finish = () => {
    registerUser({ name: name.trim(), age: Number(age), phone: phone.trim(), lang, family });
    navigate({ to: "/dashboard" });
  };

  return (
    <main className="mx-auto min-h-screen max-w-xl space-y-5 px-4 py-6">
      <Link to="/" className="inline-flex min-h-12 items-center gap-2 text-lg font-bold text-primary">
        <ArrowLeft className="size-6" /> {t("back")}
      </Link>
      <h1 className="text-3xl font-bold">{t("register")}</h1>
      <p className="text-lg font-semibold text-muted-foreground">{step} / 2</p>
      {!hydrated ? null : step === 1 ? (
        <Card className="space-y-4">
          <h2 className="text-2xl font-bold">{t("personalDetails")}</h2>
          <Field label={t("fullName")} error={errors.name}>
            <TextInput value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label={t("age")} error={errors.age}>
            <TextInput type="number" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <Field label={`${t("mobile")} (${t("optional")})`}>
            <TextInput type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <div className="space-y-2">
            <p className="text-lg font-semibold">{t("language")}</p>
            <LanguagePicker value={lang} onChange={setLanguage} />
          </div>
          <BigButton className="w-full" onClick={next}>
            {t("next")}
          </BigButton>
        </Card>
      ) : (
        <Card className="space-y-4">
          <h2 className="text-2xl font-bold">{t("family")}</h2>
          <p className="text-lg text-muted-foreground">{t("familyHint")}</p>
          <FamilyEditor
            members={family}
            defaultEmergency
            onSave={(m) =>
              setFamily((f) => (f.some((x) => x.id === m.id) ? f.map((x) => (x.id === m.id ? m : x)) : [...f, m]))
            }
            onDelete={(id) => setFamily((f) => f.filter((x) => x.id !== id))}
          />
          <div className="flex flex-wrap gap-2 pt-2">
            <BigButton variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft /> {t("back")}
            </BigButton>
            <BigButton className="grow" onClick={finish}>
              <Check /> {t("createAccount")}
            </BigButton>
          </div>
        </Card>
      )}
      <Notice>{t("demoAuthNote")}</Notice>
    </main>
  );
}
