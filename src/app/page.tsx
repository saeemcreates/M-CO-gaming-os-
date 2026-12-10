import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/shell/brand";
import { getSessionUser } from "@/server/auth/session";
import { resolveHomePath } from "@/server/auth/home";

export default async function Home() {
  const user = await getSessionUser();
  if (user) redirect(await resolveHomePath());

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-6">
      <div
        aria-hidden
        className="bg-primary/20 pointer-events-none absolute -top-40 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full blur-3xl"
      />
      <div
        aria-hidden
        className="bg-brand-cyan/10 pointer-events-none absolute right-0 -bottom-40 h-80 w-[32rem] rounded-full blur-3xl"
      />
      <div className="relative max-w-xl text-center">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Run your gaming café{" "}
          <span className="from-primary to-brand-cyan bg-gradient-to-r bg-clip-text text-transparent">
            without the notebook
          </span>
        </h1>
        <p className="text-muted-foreground mt-4">
          Stations, sessions, billing, bookings and customers in one place, with every discount and void on record.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
