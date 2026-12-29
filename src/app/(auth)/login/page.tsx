import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in | BoardRoom" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mt-6 text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">Log in to open your rooms.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
