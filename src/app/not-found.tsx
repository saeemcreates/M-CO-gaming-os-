import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="text-primary font-mono text-sm">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
