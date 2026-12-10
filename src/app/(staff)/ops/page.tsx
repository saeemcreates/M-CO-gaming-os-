import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Floor" };

export default function StaffFloor() {
  return (
    <>
      <PageHeader title="Live floor" description="Every station, its timer and running amount." />
      <ComingSoon title="Stations and live sessions" milestone="M2">
        Start, pause and end sessions with bills calculated on the server.
      </ComingSoon>
    </>
  );
}
