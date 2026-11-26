import { Tag } from "lucide-react";
import { formatCOP } from "@/lib/format";
import { STOREWIDE_PROMO } from "@/lib/promo";

// Desglose del descuento de la promoción general para el carrito, la selección
// y el formulario de pago: precio de lista, cuánto se ahorra y la aclaración
// de que no aplica a crédito. Quien lo use decide cuándo mostrarlo (solo con
// la promoción vigente, ver usePromo).
export default function PromoDiscountLines({
  list,
  total,
}: {
  list: number; // subtotal a precio de lista
  total: number; // subtotal con el descuento ya aplicado
}) {
  const ahorro = list - total;
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/10 px-3.5 py-3 text-sm">
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
        <Tag className="h-3.5 w-3.5" /> Promoción {STOREWIDE_PROMO.percent}% en toda la tienda
      </p>
      <div className="flex justify-between text-secondary">
        <span>Precio de lista</span>
        <span className="line-through decoration-destructive/40">{formatCOP(list)}</span>
      </div>
      <div className="mt-1 flex justify-between font-semibold text-accent">
        <span>Descuento ({STOREWIDE_PROMO.percent}%)</span>
        <span>−{formatCOP(ahorro)}</span>
      </div>
      <p className="mt-2 text-[0.7rem] leading-snug text-secondary/80">
        No aplica para compras a crédito (Addi o Sistecrédito).
      </p>
    </div>
  );
}
