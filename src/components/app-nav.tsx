"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LayoutGrid, ScrollText, Users } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rooms", label: "My rooms", icon: LayoutGrid },
];

const adminLinks = [
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/audit-logs", label: "Audit log", icon: ScrollText },
];

// A tab bar at the bottom on a phone, a list in the sidebar on a bigger screen
export function AppNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const items = isAdmin ? [...links, ...adminLinks] : links;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t bg-background md:static md:flex-1 md:flex-col md:gap-1 md:border-0 md:pt-6">
      {items.map(({ href, label, icon: Icon }) => {
        const open = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            aria-current={open ? "page" : undefined}
            className="flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground aria-[current=page]:text-accent-foreground md:flex-none md:flex-row md:gap-3 md:rounded-lg md:px-3 md:text-sm md:hover:bg-muted md:aria-[current=page]:bg-accent"
          >
            <Icon size={18} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
