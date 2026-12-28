import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = { title: "Register | BoardRoom" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mt-6 text-2xl font-bold">Create your account</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">Free for students. Takes a minute.</p>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </>
  );
}
