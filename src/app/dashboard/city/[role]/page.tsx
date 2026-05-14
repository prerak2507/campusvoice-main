"use client";

import { useParams } from "next/navigation";
import CityDashboard from "@/components/pages/dashboards/CityDashboard";

export default function CityRolePage() {
  const params = useParams();
  const role = params?.role as string;
  return <CityDashboard role={role} />;
}
