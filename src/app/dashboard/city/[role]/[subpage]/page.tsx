"use client";

import { useParams } from "next/navigation";
import CityDashboard from "@/components/pages/dashboards/CityDashboard";

export default function CitySubPage() {
  const params = useParams();
  const role = params?.role as string;
  return <CityDashboard role={role} />;
}
