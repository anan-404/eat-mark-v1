import { useState } from 'react';

export function NumberDraft({ id, label, value, minimum, maximum, className, onCommit, allowReset = false }: {
  id?: string; label?: string; value: number; minimum: number; maximum: number; className: string;
  onCommit: (value: number | null) => void; allowReset?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return <input
    id={id}
    type="number"
    inputMode="decimal"
    min={minimum}
    max={maximum}
    step="any"
    aria-label={label}
    className={className}
    value={draft ?? value}
    onChange={(event) => setDraft(event.target.value)}
    onKeyDown={(event) => {
      if (event.key === 'Enter') event.currentTarget.blur();
    }}
    onBlur={() => {
      if (draft === null) return;
      setDraft(null);
      if (!draft.trim()) {
        if (allowReset) onCommit(null);
        return;
      }
      const number = Number(draft);
      if (Number.isFinite(number)) onCommit(Math.min(maximum, Math.max(minimum, number)));
    }}
  />;
}
