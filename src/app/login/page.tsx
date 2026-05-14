import { Suspense } from "react";
import LoginPage from "@/components/pages/Login";

export default function Login() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050A14]" />}>
      <LoginPage />
    </Suspense>
  );
}
