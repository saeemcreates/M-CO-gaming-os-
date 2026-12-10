import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  accent = "violet",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: "violet" | "cyan" | "success";
  icon?: ReactNode;
}) {
  return (
    <Card className="gap-2 py-4">
      <CardContent className="flex items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
          <p className="tabular mt-2 text-2xl font-semibold">{value}</p>
          {hint ? <p className="text-muted-foreground mt-1 text-xs">{hint}</p> : null}
        </div>
        {icon ? (
          <div
            className={cn(
              "grid size-9 place-items-center rounded-lg",
              accent === "violet" && "bg-primary/15 text-primary",
              accent === "cyan" && "bg-brand-cyan/15 text-brand-cyan",
              accent === "success" && "bg-success/15 text-success",
            )}
          >
            {icon}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
