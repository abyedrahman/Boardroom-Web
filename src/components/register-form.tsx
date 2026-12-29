"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle } from "lucide-react";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";
import { errorMessage } from "@/lib/api-error";
import { passwordRules, registerSchema, type RegisterValues } from "@/lib/auth-schema";
import { nextPage } from "@/lib/next-page";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });
  const password = useWatch({ control, name: "password" }) ?? "";

  async function onSubmit({ name, email, password }: RegisterValues) {
    try {
      await apiClient("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
    } catch (e) {
      setError("root", { message: errorMessage(e) });
      return;
    }
    // The account is ready, so log in with the same values
    await fetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    router.replace(nextPage(params.get("next")));
    router.refresh();
  }

  // method="post" keeps the password out of the address if JavaScript is still loading
  return (
    <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <TextField
        label="Full name"
        placeholder="Your full name"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextField
        label="Email"
        type="email"
        placeholder="you@student.aiub.edu"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <TextField
        label="Password"
        type="password"
        placeholder="Create a password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {passwordRules.map((rule) => {
          const ok = rule.test.test(password);
          return (
            <li key={rule.label} className={"flex items-center gap-2 " + (ok ? "text-emerald-700" : "text-muted-foreground")}>
              {ok ? <Check size={14} /> : <Circle size={14} />}
              {rule.label}
              <span className="sr-only">{ok ? "done" : "missing"}</span>
            </li>
          );
        })}
      </ul>
      <TextField
        label="Confirm password"
        type="password"
        placeholder="Type it again"
        autoComplete="new-password"
        error={errors.confirm?.message}
        {...register("confirm")}
      />
      {errors.root && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="h-11 w-full">
        {isSubmitting ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href={"/login?" + params} className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
