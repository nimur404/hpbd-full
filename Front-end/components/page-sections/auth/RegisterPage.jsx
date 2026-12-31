"use client";
import RegisterLeft from "@/components/auth/RegisterLeft";
import RegisterRight from "@/components/auth/RegisterRight";


export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        <RegisterLeft />
        <RegisterRight />
      </div>
    </main>
  );
}