"use client";

import { useParams } from "next/navigation";
import IndustryDashboard from "@/components/pages/dashboards/IndustryDashboard";

export default function IndustryRolePage() {
  const params = useParams();
  const role = params?.role as string;
  return <IndustryDashboard role={role} />;
}
