"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PackageCheck } from "lucide-react";

export default function ShipButton({ id, shipped }: { id: string; shipped: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shipped: !shipped }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50 ${
        shipped ? "border border-border text-secondary" : "bg-primary text-on-primary"
      }`}
    >
      <PackageCheck className="h-4 w-4" />
      {shipped ? "Quitar despachado" : "Marcar como despachado"}
    </button>
  );
}
