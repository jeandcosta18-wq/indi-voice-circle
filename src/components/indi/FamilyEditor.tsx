import { Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { RELATIONS, uid, useT, type FamilyMember, type Relation } from "@/lib/store";
import { BigButton, Field, SelectInput, TextInput } from "./Field";

const validPhone = (p: string) => p.replace(/\D/g, "").length >= 6;

export function FamilyEditor({
  members,
  onSave,
  onDelete,
  defaultEmergency = false,
  showCall = false,
}: {
  members: FamilyMember[];
  onSave: (m: FamilyMember) => void;
  onDelete: (id: string) => void;
  defaultEmergency?: boolean;
  showCall?: boolean;
}) {
  const t = useT();
  const [editing, setEditing] = useState<FamilyMember | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  const startNew = () => {
    setErrors({});
    setEditing({ id: uid(), name: "", phone: "", relation: "son", emergency: defaultEmergency });
  };

  const submit = () => {
    if (!editing) return;
    const e: { name?: string; phone?: string } = {};
    if (!editing.name.trim()) e.name = t("required");
    if (!validPhone(editing.phone)) e.phone = t("invalidPhone");
    setErrors(e);
    if (e.name || e.phone) return;
    onSave({ ...editing, name: editing.name.trim(), phone: editing.phone.trim() });
    setEditing(null);
  };

  return (
    <div className="space-y-3">
      {members.length === 0 && !editing && <p className="text-lg text-muted-foreground">{t("noFamily")}</p>}
      <ul className="space-y-3">
        {members.map((m) => (
          <li key={m.id} className="rounded-2xl border-2 border-border bg-card p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <p className="truncate text-xl font-bold">{m.name}</p>
                <p className="text-lg text-muted-foreground">
                  {t(`rel_${m.relation}`)} · {m.phone}
                </p>
                {m.emergency && (
                  <p className="mt-1 inline-block rounded-full bg-destructive-soft px-3 text-sm font-bold text-destructive">
                    {t("emergencyContact")}
                  </p>
                )}
              </div>
              {showCall && (
                <a
                  href={`tel:${m.phone}`}
                  className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-accent px-4 text-lg font-bold text-accent-foreground"
                >
                  <Phone className="size-6" /> {t("call")}
                </a>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <BigButton variant="outline" className="min-h-12 text-base" onClick={() => { setErrors({}); setEditing(m); }}>
                <Pencil /> {t("edit")}
              </BigButton>
              <BigButton
                variant="outline"
                className="min-h-12 border-destructive text-base text-destructive"
                onClick={() => onDelete(m.id)}
              >
                <Trash2 /> {t("delete")}
              </BigButton>
            </div>
          </li>
        ))}
      </ul>

      {editing ? (
        <div className="space-y-3 rounded-2xl border-2 border-primary bg-secondary/50 p-4">
          <Field label={t("fullName")} error={errors.name}>
            <TextInput value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </Field>
          <Field label={t("mobile")} error={errors.phone}>
            <TextInput
              type="tel"
              inputMode="tel"
              value={editing.phone}
              onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
            />
          </Field>
          <Field label={t("relation")}>
            <SelectInput
              value={editing.relation}
              onChange={(e) => setEditing({ ...editing, relation: e.target.value as Relation })}
            >
              {RELATIONS.map((r) => (
                <option key={r} value={r}>
                  {t(`rel_${r}`)}
                </option>
              ))}
            </SelectInput>
          </Field>
          <label className="flex min-h-12 items-center gap-3 text-lg font-semibold">
            <input
              type="checkbox"
              className="size-7 accent-destructive"
              checked={editing.emergency}
              onChange={(e) => setEditing({ ...editing, emergency: e.target.checked })}
            />
            {t("emergencyContact")}
          </label>
          <div className="flex flex-wrap gap-2">
            <BigButton onClick={submit}>{t("save")}</BigButton>
            <BigButton variant="outline" onClick={() => setEditing(null)}>
              {t("cancel")}
            </BigButton>
          </div>
        </div>
      ) : (
        <BigButton variant="teal" className="w-full" onClick={startNew}>
          <Plus /> {t("addFamily")}
        </BigButton>
      )}
    </div>
  );
}
