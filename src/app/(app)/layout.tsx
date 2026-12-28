import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AppNav } from "@/components/app-nav";
import { UserMenu } from "@/components/user-menu";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

// The frame around every page after login
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-muted md:flex-row dark:bg-background">
      <aside className="flex h-16 items-center justify-between border-b bg-background px-4 md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:flex-col md:items-stretch md:border-r md:border-b-0 md:py-5">
        <Link href="/dashboard" className="flex items-center gap-3 text-lg font-bold md:px-2">
          <Image src="/logo-indigo.svg" alt="" width={28} height={28} />
          BoardRoom
        </Link>
        <Suspense>
          <UserPart />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1 pb-20 md:pb-0">{children}</main>
    </div>
  );
}

// Waits for the API, so the frame itself can show at once
async function UserPart() {
  const { data: user } = await api<User>("/auth/me");

  return (
    <>
      <AppNav isAdmin={user.role === "ROLE_ADMIN"} />
      <UserMenu user={user} />
    </>
  );
}
