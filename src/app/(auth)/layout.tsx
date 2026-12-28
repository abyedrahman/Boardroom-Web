import { Suspense } from "react";
import Image from "next/image";
import { AuthTabs } from "@/components/auth-tabs";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-muted lg:flex-row">
      <aside className="bg-primary p-6 text-primary-foreground lg:flex lg:w-[47%] lg:flex-col lg:p-12">
        <p className="flex items-center gap-3 text-xl font-bold">
          <Image src="/logo.svg" alt="" width={28} height={28} />
          BoardRoom
        </p>
        <div className="hidden lg:block">
          <p className="mt-8 max-w-sm text-4xl leading-tight font-bold">
            One room for your group&apos;s chat and boards.
          </p>
          <p className="mt-4 max-w-md opacity-80">
            Invite classmates with a link, approve who gets in, and keep every board and message for
            next week&apos;s session.
          </p>
        </div>
        <Image
          src="/auth-board.svg"
          alt=""
          width={410}
          height={230}
          loading="eager"
          className="m-auto hidden h-auto w-full max-w-xl lg:block"
        />
      </aside>

      <main className="flex flex-1 justify-center px-6 py-10 lg:items-center">
        <div className="w-full max-w-sm">
          <Suspense fallback={<div className="h-12" />}>
            <AuthTabs />
          </Suspense>
          {children}
        </div>
      </main>
    </div>
  );
}
