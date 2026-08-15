"use client";

import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const primaryLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/service-users", label: "Service Users" },
  { href: "/dashboard", label: "Forms" },
];

const supervisorLinks = [
  { href: "/users", label: "Manage App Users" },
  { href: "/activity-log", label: "Activity Log" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!loading && profile?.first_login && pathname !== "/change-password") {
      router.replace("/change-password");
    }
  }, [loading, pathname, profile?.first_login, router]);

  const links = [
    ...primaryLinks,
    ...(profile?.role === "supervisor" ? supervisorLinks : []),
  ];

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
        <span className="font-semibold">Key Worker Records</span>
        <Button
          aria-label="Toggle navigation"
          onClick={() => setMobileNavOpen((open) => !open)}
          size="icon"
          variant="ghost"
        >
          <Menu />
        </Button>
      </header>

      <aside
        className={`fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r bg-background p-4 transition-transform md:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-8 px-2">
          <p className="font-semibold">Key Worker Records</p>
          <p className="text-sm text-muted-foreground">Alyson House</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {links.map((link) => (
            <Link
              className={`rounded-md px-3 py-2 text-sm font-medium hover:bg-muted ${
                pathname === link.href ? "bg-muted" : ""
              }`}
              href={link.href}
              key={link.label}
              onClick={() => setMobileNavOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="border-t pt-4">
          <p className="px-2 text-sm font-medium">
            {profile?.display_name ?? "Loading..."}
          </p>
          <Button className="mt-2 w-full justify-start" onClick={handleSignOut} variant="ghost">
            <LogOut />
            Sign Out
          </Button>
        </div>
      </aside>

      <main className="p-4 md:ml-64 md:p-8">{children}</main>
    </div>
  );
}
