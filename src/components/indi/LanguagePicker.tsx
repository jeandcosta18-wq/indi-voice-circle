import { LANGS, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguagePicker({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup">
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={value === l.code}
          onClick={() => onChange(l.code)}
          className={cn(
            "min-h-16 rounded-xl border-2 px-2 text-lg font-bold",
            value === l.code
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:border-primary",
          )}
        >
          {l.native}
        </button>
      ))}
    </div>
  );
}

export function LanguageSelect({ value, onChange, label }: { value: Lang; onChange: (l: Lang) => void; label: string }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as Lang)}
      className="h-12 rounded-xl border-2 border-input bg-card px-2 text-base font-semibold text-foreground"
    >
      {LANGS.map((l) => (
        <option key={l.code} value={l.code}>
          {l.native}
        </option>
      ))}
    </select>
  );
}
