"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const tabs = [
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Register" },
];

export function AuthTabs() {
  const pathname = usePathname();
  const params = useSearchParams();

  return (
    <nav className="grid grid-cols-2 rounded-xl bg-foreground/5 p-1 text-sm font-medium">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href + "?" + params}
          aria-current={pathname === tab.href ? "page" : undefined}
          className="rounded-lg py-2.5 text-center text-muted-foreground hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
