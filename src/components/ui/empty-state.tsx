import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, icon: Icon = Inbox, action, className }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-2xl border border-dashed border-volar-line bg-white px-6 py-14 text-center",
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-volar-mist text-volar-blue">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 text-lg font-bold text-volar-navy">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-volar-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
