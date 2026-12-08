import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/format";
import { site } from "@/lib/site";
import type { OrderItemSnapshot } from "@/lib/orders";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import ShipButton from "@/components/admin/ShipButton";
import ScrollFadeBox from "@/components/admin/ScrollFadeBox";

export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; cls: string }> = {
  PAID: { label: "Pagado", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200" },
  PENDING: { label: "Pendiente", cls: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200" },
  DECLINED: { label: "Rechazado", cls: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-200" },
  VOIDED: { label: "Anulado", cls: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-200" },
  ERROR: { label: "Error", cls: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-200" },
};

const PAGE_SIZE = 50;

type SP = Promise<{ estado?: string; q?: string; page?: string }>;

export default async function PedidosAdminPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const estado = sp.estado && STATUS[sp.estado] ? sp.estado : "";
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const where: Prisma.OrderWhereInput = {
    ...(estado ? { status: estado as Prisma.OrderWhereInput["status"] } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" } },
            { customerName: { contains: q, mode: "insensitive" } },
            { customerEmail: { contains: q, mode: "insensitive" } },
            { customerPhone: { contains: q } },
            { wompiTransactionId: { contains: q } },
          ],
        }
      : {}),
  };

  const [orders, total, paidAgg, toShip] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.order.count({ where }),
    prisma.order.aggregate({ where: { status: "PAID" }, _sum: { totalAmount: true }, _count: true }),
    prisma.order.count({ where: { status: "PAID", shippedAt: null } }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => {
    const u = new URLSearchParams();
    if (estado) u.set("estado", estado);
    if (q) u.set("q", q);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `/admin/pedidos${s ? `?${s}` : ""}`;
  };

  const filters = [{ key: "", label: "Todos" }, ...Object.entries(STATUS).map(([key, v]) => ({ key, label: v.label }))];

  return (
    <div>
      <h1 className="mb-2 font-serif text-3xl text-primary">Pedidos</h1>
      <p className="mb-6 max-w-2xl text-sm text-secondary">
        Historial de compras. La <strong>referencia (TG-…)</strong> es la misma que
        aparece en la columna «Referencia» del panel de Wompi: así cruzas cada pago con lo
        que pidió el cliente.
      </p>

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm text-secondary">Pedidos pagados</p>
          <p className="mt-1 font-serif text-3xl text-primary">{paidAgg._count}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm text-secondary">Total vendido</p>
          <p className="mt-1 font-serif text-3xl text-primary">{formatCOP(paidAgg._sum.totalAmount ?? 0)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm text-secondary">Pagados por despachar</p>
          <p className="mt-1 font-serif text-3xl text-primary">{toShip}</p>
        </div>
      </section>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <Link
              key={f.key}
              href={f.key ? `/admin/pedidos?estado=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}` : `/admin/pedidos${q ? `?q=${encodeURIComponent(q)}` : ""}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                estado === f.key ? "bg-primary text-on-primary" : "border border-border text-secondary hover:text-primary"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
        <form className="flex items-center gap-2" action="/admin/pedidos">
          {estado && <input type="hidden" name="estado" value={estado} />}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Cliente, correo, teléfono o referencia"
              className="w-72 rounded-full border border-border bg-surface py-2 pl-9 pr-4 text-sm text-primary"
            />
          </div>
          <button className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-on-primary">Buscar</button>
        </form>
      </div>

      {orders.length === 0 && (
        <p className="rounded-2xl border border-border bg-surface p-6 text-secondary">
          No hay pedidos {q || estado ? "con ese filtro" : "todavía"}.
        </p>
      )}

      {orders.length > 0 && (
      <ScrollFadeBox className="max-h-[calc(100dvh-26rem)] min-h-72 overflow-auto rounded-2xl border border-border bg-surface p-3 md:p-4">
        <div className="space-y-3">
        {orders.map((o) => {
          const items = o.items as OrderItemSnapshot[];
          const st = STATUS[o.status] ?? STATUS.PENDING;
          const pieces = items.reduce((n, i) => n + i.qty, 0);
          const phone = o.customerPhone.replace(/\D/g, "");
          const waPhone = phone.length === 10 ? `57${phone}` : phone;
          const summary =
            `Pedido ${o.reference}\n${o.customerName}\n\n` +
            items
              .map((i, n) => `${n + 1}. ${i.name} (Ref: ${i.slug})${i.size ? ` - ${i.size}` : ""} x${i.qty} = ${formatCOP(i.unitPrice * i.qty)}`)
              .join("\n") +
            `\n\nTotal: ${formatCOP(o.totalAmount)}\nEnvío: ${o.shippingAddress}, ${o.shippingCity}, ${o.shippingDepartment}` +
            (o.shippingNotes ? ` (${o.shippingNotes})` : "");

          return (
            <details key={o.id} className="group rounded-2xl border border-border bg-surface-alt">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-5 gap-y-2 p-4 md:px-5">
                <div className="min-w-[9rem]">
                  <p className="text-sm text-primary">
                    {o.createdAt.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "short", year: "numeric" })}
                  </p>
                  <p className="font-mono text-xs text-secondary">{o.reference}</p>
                </div>
                <div className="min-w-[10rem] flex-1">
                  <p className="text-sm text-primary">{o.customerName}</p>
                  <p className="text-xs text-secondary">{pieces} {pieces === 1 ? "pieza" : "piezas"} · {o.shippingCity}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {o.stockShortage && (
                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800 dark:bg-red-400/15 dark:text-red-200">Faltó stock</span>
                  )}
                  {o.status === "PAID" && (
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${o.shippedAt ? "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200" : "bg-stone-200 text-stone-700 dark:bg-stone-400/15 dark:text-stone-200"}`}>
                      {o.shippedAt ? "Despachado" : "Por despachar"}
                    </span>
                  )}
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${st.cls}`}>{st.label}</span>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-serif text-lg text-primary">{formatCOP(o.totalAmount)}</p>
                    <p className="text-xs text-secondary">{o.paymentMethod ?? "—"}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-secondary transition-transform group-open:rotate-180" />
                </div>
              </summary>

              <div className="border-t border-border p-4 md:px-5">
                <ul className="divide-y divide-border text-sm">
                  {items.map((i, n) => (
                    <li key={n} className="flex justify-between gap-4 py-2">
                      <span>
                        <span className="text-primary">{i.name}</span>
                        <span className="block text-xs text-secondary">
                          Ref: {i.slug}{i.size ? ` · ${i.size}` : ""} · {i.qty} × {formatCOP(i.unitPrice)}
                        </span>
                      </span>
                      <span className="shrink-0 text-primary">{formatCOP(i.unitPrice * i.qty)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
                  <div className="text-secondary">
                    <p className="text-primary">{o.customerName} · {o.customerPhone}</p>
                    <p>{o.customerEmail}</p>
                    <p>{o.shippingAddress}, {o.shippingCity}, {o.shippingDepartment}{o.shippingNotes ? ` · ${o.shippingNotes}` : ""}</p>
                    {o.wompiTransactionId && <p className="mt-1 font-mono text-xs">Wompi: {o.wompiTransactionId}</p>}
                    {o.paidAt && <p className="text-xs">Pagado: {o.paidAt.toLocaleString("es-CO", { timeZone: "America/Bogota" })}</p>}
                  </div>
                  <div className="text-right text-secondary">
                    <p>Subtotal {formatCOP(o.subtotal)}</p>
                    <p>Envío {formatCOP(o.shippingCost)}</p>
                    <p className="font-serif text-xl text-primary">Total {formatCOP(o.totalAmount)}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {o.status === "PAID" && <ShipButton id={o.id} shipped={!!o.shippedAt} />}
                  <a
                    href={`https://wa.me/${waPhone}?text=${encodeURIComponent(`Hola ${o.customerName}, te escribimos de ${site.fullName} por tu pedido ${o.reference}.`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-medium text-white"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Escribir al cliente
                  </a>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(summary)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-primary"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Enviar resumen
                  </a>
                </div>
              </div>
            </details>
          );
        })}
        </div>
      </ScrollFadeBox>
      )}

      {pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm text-secondary">
          {page > 1 && <Link href={href(page - 1)} className="text-primary underline">← Anterior</Link>}
          <span>Página {page} de {pages}</span>
          {page < pages && <Link href={href(page + 1)} className="text-primary underline">Siguiente →</Link>}
        </div>
      )}
    </div>
  );
}
