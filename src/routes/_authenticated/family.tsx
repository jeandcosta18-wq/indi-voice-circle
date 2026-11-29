import { createFileRoute } from "@tanstack/react-router";
import { Bell, HeartHandshake } from "lucide-react";
import { useState } from "react";
import { FamilyEditor } from "@/components/indi/FamilyEditor";
import { BigButton, Card, SelectInput } from "@/components/indi/Field";
import { PageTitle } from "@/components/indi/PageTitle";
import { Notice } from "@/components/indi/VoiceNotice";
import { deleteFamilyMember, saveFamilyMember, useCurrent, useT } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/family")({
  head: () => ({
    meta: [
      { title: "Family Connection — INDI YOU" },
      { name: "description", content: "Call and stay in touch with your family." },
      { property: "og:title", content: "Family Connection — INDI YOU" },
      { property: "og:description", content: "Call and stay in touch with your family." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Family,
});

function Family() {
  const t = useT();
  const { user } = useCurrent();
  const [target, setTarget] = useState("");
  const [sent, setSent] = useState(false);
  if (!user) return null;
  const member = user.family.find((f) => f.id === target) ?? user.family[0];

  return (
    <>
      <PageTitle icon={HeartHandshake} title={t("familyConn")} tone="teal" />
      <FamilyEditor members={user.family} onSave={saveFamilyMember} onDelete={deleteFamilyMember} showCall />

      {member && (
        <Card className="space-y-3">
          <h2 className="text-2xl font-bold">{t("messagePreview")}</h2>
          <SelectInput value={member.id} onChange={(e) => { setTarget(e.target.value); setSent(false); }} aria-label={t("family")}>
            {user.family.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({t(`rel_${f.relation}`)})
              </option>
            ))}
          </SelectInput>
          <p className="rounded-xl bg-muted p-3 text-lg">
            {t("familyMsg", { relation: member.name.split(" ")[0] ?? member.name, name: user.name })}
          </p>
          <BigButton variant="teal" className="w-full" onClick={() => setSent(true)}>
            <Bell /> {t("notifyFamily")}
          </BigButton>
          {sent && <Notice tone="warn">{t("notifySimulated")}</Notice>}
        </Card>
      )}
    </>
  );
}
