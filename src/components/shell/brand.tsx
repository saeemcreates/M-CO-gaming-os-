import { Gamepad2 } from "lucide-react";

export function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="from-primary to-brand-cyan shadow-primary/25 grid size-8 place-items-center rounded-lg bg-gradient-to-br shadow-lg">
        <Gamepad2 className="size-4 text-white" aria-hidden />
      </div>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight">M&amp;Co Café OS</div>
        {subtitle ? <div className="text-muted-foreground text-xs">{subtitle}</div> : null}
      </div>
    </div>
  );
}
