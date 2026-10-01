"use client";

import BigOLoader from "@/components/BigOLoader";
import dynamic from "next/dynamic";

const WorkspaceDashboard = dynamic(
  () => import("@/components/workspace/WorkspaceDashboard"),
  {
    ssr: false,
    loading: () => (
      <BigOLoader />
    ),
  }
);

export default function WorkspacePage() {
  return <WorkspaceDashboard />;
}
