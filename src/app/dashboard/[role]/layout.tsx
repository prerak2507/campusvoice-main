"use client";

import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { UserRole } from "@/types/roles";
import { useParams } from "next/navigation";

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const role = params?.role as UserRole;

  return (
    <ProtectedRoute allowedRoles={[role]}>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}
