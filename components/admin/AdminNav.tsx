"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Package, Tags, Store, ClipboardList } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/categorias", label: "Categorías", icon: Tags },
  { href: "/admin/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/admin/mayoristas", label: "Mayoristas", icon: Store },
];

export default function AdminNav({ user }: { user: string }) {
  const pathname = usePathname();
  const router = useRouter();
  // Pestaña tocada cuya página todavía no llega. Se marca al instante para que
  // el clic se note aunque el servidor tarde un momento en responder; antes la
  // pestaña no cambiaba hasta que la página nueva estaba lista y parecía que
  // el clic no había funcionado.
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => setPendingHref(null), [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-y-3 px-5 py-3.5 md:px-8">
        <div className="flex items-center gap-3 md:gap-6">
          <Link href="/admin/productos" className="flex shrink-0 items-center gap-2" aria-label="TreeGold · Admin">
            <Image src="/logo-sm.png" alt="" width={188} height={200} className="h-8 w-auto" />
            <span className="hidden font-serif text-lg text-primary sm:inline">Admin</span>
          </Link>
          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pendingHref ? pendingHref === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => !pathname.startsWith(href) && setPendingHref(href)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active ? "bg-primary text-on-primary" : "text-secondary hover:text-primary"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm text-secondary">
          <span className="hidden sm:inline-block">{user}</span>
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 font-medium text-secondary transition-colors hover:border-accent hover:text-primary cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>
      </div>
    </header>
  );
}
