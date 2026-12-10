import type { Metadata } from "next";
import { Brand } from "@/components/shell/brand";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Customer portal" };

export default function CustomerPortal() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <Brand subtitle="Customer" />
      </div>
      <ComingSoon title="Customer portal: bookings, wallet and tournaments" milestone="M7" />
    </div>
  );
}
