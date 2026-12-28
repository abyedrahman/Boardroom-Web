"use client";

import { useTheme } from "next-themes";
import { LogOut, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { User } from "@/lib/types";

// "Abrar Faiaz Siddiquy" becomes "AS"
function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (words[0][0] + last).toUpperCase();
}

export function UserMenu({ user }: { user: User }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    // A full page load clears everything the last user had in memory
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login";
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={"Account menu of " + user.name}
        className="flex items-center gap-3 rounded-lg text-left text-sm md:p-2 md:hover:bg-muted"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
          {initials(user.name)}
        </span>
        <span className="hidden min-w-0 md:block">
          <span className="block truncate font-medium">{user.name}</span>
          <span className="block text-xs text-muted-foreground">
            {user.role === "ROLE_ADMIN" ? "Admin" : "Student"}
          </span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem className="py-2" onClick={() => setTheme(isDark ? "light" : "dark")}>
          {isDark ? <Sun /> : <Moon />}
          {isDark ? "Light mode" : "Dark mode"}
        </DropdownMenuItem>
        <DropdownMenuItem className="py-2" variant="destructive" onClick={logout}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
