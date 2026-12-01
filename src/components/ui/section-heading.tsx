import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
};

export function SectionHeading({ eyebrow, title, description, action, className, as: Tag = "h2" }: Props) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-volar-blue">{eyebrow}</p>
        )}
        <Tag className="mt-2 font-display text-3xl leading-tight text-volar-navy sm:text-4xl">{title}</Tag>
        {description && <p className="mt-3 text-base text-volar-muted sm:text-lg">{description}</p>}
      </div>
      {action}
    </div>
  );
}
