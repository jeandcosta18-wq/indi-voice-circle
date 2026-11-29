import { createFileRoute } from "@tanstack/react-router";
import { Phone, Siren } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FamilyEditor } from "@/components/indi/FamilyEditor";
import { BigButton, Card } from "@/components/indi/Field";
import { PageTitle } from "@/components/indi/PageTitle";
import { Notice } from "@/components/indi/VoiceNotice";
import { speak } from "@/lib/speech";
import { deleteFamilyMember, saveFamilyMember, useCurrent, useT } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/emergency")({
  head: () => ({
    meta: [
      { title: "Emergency Help — INDI YOU" },
      { name: "description", content: "SOS screen with quick calls to emergency contacts." },
      { property: "og:title", content: "Emergency Help — INDI YOU" },
      { property: "og:description", content: "SOS screen with quick calls to emergency contacts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Emergency,
});

function Emergency() {
  const t = useT();
  const { user, lang } = useCurrent();
  const [confirm, setConfirm] = useState(false);
  const [active, setActive] = useState(false);
  if (!user) return null;
  const contacts = user.family.filter((f) => f.emergency);
  const message = t("emergencyMsg", { name: user.name });

  return (
    <>
      <PageTitle icon={Siren} title={t("emergency")} tone="danger" />

      <div className="flex flex-col items-center gap-3 py-2">
        <button
          onClick={() => setConfirm(true)}
          className="flex size-56 flex-col items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-soft ring-8 ring-destructive/20 outline-hidden focus-visible:ring-destructive/50"
        >
          <span className="text-6xl font-bold">{t("sos")}</span>
          <span className="text-xl font-semibold">{t("pressForHelp")}</span>
        </button>
      </div>

      {active && (
        <Card className="space-y-4 border-destructive bg-destructive-soft">
          <h2 className="text-2xl font-bold text-destructive">{t("sosActive")}</h2>
          <Notice tone="warn">{t("sosSimulated")}</Notice>
          <div className="grid gap-2">
            {contacts.map((c) => (
              <a key={c.id} href={`tel:${c.phone}`} className="flex min-h-16 items-center gap-3 rounded-xl bg-destructive px-4 text-xl font-bold text-destructive-foreground">
                <Phone className="size-7 shrink-0" />
                <span className="min-w-0 truncate">
                  {t("call")} {c.name} ({t(`rel_${c.relation}`)})
                </span>
              </a>
            ))}
            <a href="tel:112" className="flex min-h-16 items-center gap-3 rounded-xl border-2 border-destructive bg-card px-4 text-xl font-bold text-destructive">
              <Phone className="size-7 shrink-0" /> {t("callEmergency")}
            </a>
          </div>
          <div>
            <p className="text-lg font-bold">{t("messagePreview")}</p>
            <p className="rounded-xl border-2 border-border bg-card p-3 text-lg">{message}</p>
          </div>
          <BigButton variant="outline" onClick={() => setActive(false)}>
            {t("close")}
          </BigButton>
        </Card>
      )}

      <Card className="space-y-3">
        <h2 className="text-2xl font-bold">{t("emergencyContacts")}</h2>
        {contacts.length === 0 && <p className="text-lg text-muted-foreground">{t("noEmergencyContacts")}</p>}
        <FamilyEditor members={contacts} onSave={saveFamilyMember} onDelete={deleteFamilyMember} defaultEmergency showCall />
      </Card>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">{t("sosConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">{t("sosConfirmText")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="min-h-14 text-lg">{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="min-h-14 bg-destructive text-lg text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                setActive(true);
                speak(t("resp_help"), lang);
              }}
            >
              {t("yesHelp")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
