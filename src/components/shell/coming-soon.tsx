import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

/** Honest placeholder for a screen whose milestone is not built yet. No fake actions. */
export function ComingSoon({
  title,
  milestone,
  children,
}: {
  title: string;
  milestone: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-start gap-3 py-6 sm:flex-row sm:items-center">
        <div className="bg-muted grid size-10 place-items-center rounded-lg">
          <Construction className="text-warning size-5" aria-hidden />
        </div>
        <div>
          <p className="font-medium">
            {title} <span className="text-muted-foreground">· arrives in milestone {milestone}</span>
          </p>
          {children ? <div className="text-muted-foreground mt-1 text-sm">{children}</div> : null}
        </div>
      </CardContent>
    </Card>
  );
}
