import type { ReactNode } from "react";

export function CheckboxField({
  name,
  label,
  description,
  defaultChecked,
  disabled,
}: {
  name: string;
  label: string;
  description?: ReactNode;
  defaultChecked?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-volar-line bg-white p-4 has-[:checked]:border-volar-blue has-[:checked]:bg-volar-mist has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} disabled={disabled} className="mt-0.5 size-4 accent-volar-blue" />
      <span>
        <span className="block text-sm font-semibold text-volar-navy">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-volar-muted">{description}</span>}
      </span>
    </label>
  );
}
