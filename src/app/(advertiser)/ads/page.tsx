import type { Metadata } from "next";
import { Brand } from "@/components/shell/brand";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Advertiser portal" };

export default function AdvertiserPortal() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <Brand subtitle="Advertiser" />
      </div>
      <ComingSoon title="Advertising marketplace" milestone="M12" />
    </div>
  );
}
