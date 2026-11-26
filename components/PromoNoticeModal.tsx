"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { lockScroll } from "@/lib/scroll-lock";
import { STOREWIDE_PROMO } from "@/lib/promo";
import { usePromo } from "@/lib/usePromo";

// Aviso de la promoción general (lib/promo.ts). Va DESPUÉS del de medios de
// pago (ver SiteChrome) para que nunca haya dos ventanas encima, y solo
// aparece mientras la promoción está vigente. Como el de pagos, sale en cada
// carga de la página y no se recuerda que ya se cerró. Solo texto: el '10%'
// grande hace de imagen. Mismo marco de vidrio y animaciones que el de pagos
// (clases .pm-* de globals.css).

// Debe sobrevivir a la animación de salida más larga (la del fondo, 700 ms).
const EXIT_MS = 750;

export default function PromoNoticeModal() {
  const activa = usePromo();
  const [saliendo, setSaliendo] = useState(false);
  const [inDom, setInDom] = useState(true);
  const closeRef = useRef<HTMLButtonElement>(null);

  const visible = activa && inDom;

  // Bloquea el scroll y lleva el foco al botón mientras está en pantalla.
  useEffect(() => {
    if (!visible || saliendo) return;
    closeRef.current?.focus();
    return lockScroll();
  }, [visible, saliendo]);

  function close() {
    if (saliendo) return;
    setSaliendo(true);
    setTimeout(() => setInDom(false), EXIT_MS);
  }

  // Escape lo cierra (tocar el fondo también, ver el onClick de arriba).
  useEffect(() => {
    if (!visible || saliendo) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, saliendo]);

  if (!visible) return null;

  return (
    <div
      onClick={close}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-primary/55 px-5 py-8 backdrop-blur-md ${
        saliendo ? "pm-backdrop-out pointer-events-none" : "pm-backdrop-in"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-titulo"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-[1.125rem] border border-white/25 bg-white/15 p-[3px] shadow-2xl shadow-black/40 ring-1 ring-inset ring-white/10 backdrop-blur-xl md:max-w-md ${
          saliendo ? "pm-card-out" : "pm-card-in"
        }`}
      >
        {/* Tarjeta dorada: contra el fondo oscuro y borroso de la tienda es lo
            que más resalta, y el texto oscuro encima se lee de lejos. Se
            distingue del aviso de pagos (crema) sin salirse de la paleta. */}
        <div className="relative min-h-0 overflow-y-auto rounded-[0.9375rem] bg-gradient-to-br from-[#f6e3a8] via-[#dcb55c] to-[#b78a2c] px-6 pb-7 pt-8 text-center text-primary">
          {/* Brillo suave arriba a la izquierda. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/40 blur-3xl"
          />

          <p className="relative inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-[0.7rem] font-bold uppercase tracking-luxe text-accent-soft">
            <Sparkles className="h-3.5 w-3.5" /> Promoción especial
          </p>

          <p
            aria-hidden="true"
            className="relative mt-4 font-serif font-bold leading-none text-primary text-[8.5rem] drop-shadow-[0_2px_0_rgba(255,255,255,0.35)]"
          >
            {STOREWIDE_PROMO.percent}
            <span className="align-top text-6xl">%</span>
          </p>

          <h2
            id="promo-titulo"
            className="relative mt-2 font-serif text-3xl font-bold uppercase leading-tight tracking-wide text-primary"
          >
            <span className="sr-only">{STOREWIDE_PROMO.percent}% </span>
            de descuento
            <span className="block text-xl font-semibold normal-case tracking-normal">
              en toda la tienda
            </span>
          </h2>

          {/* Las fechas, en una franja oscura: es el dato que más se pierde. */}
          <p className="relative mt-6 rounded-xl bg-primary px-4 py-3 text-base font-semibold text-accent-soft">
            {STOREWIDE_PROMO.rangeLabel}
          </p>

          <p className="relative mx-auto mt-4 max-w-[19rem] rounded-lg border border-primary/30 px-3 py-2 text-[0.8rem] font-medium leading-snug text-primary">
            No aplica para compras a crédito (Addi o Sistecrédito).
          </p>

          <Link
            href="/coleccion"
            onClick={close}
            className="relative mt-6 flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            Ver la colección
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="relative mt-2 w-full cursor-pointer rounded-full py-2.5 text-sm font-medium text-primary/80 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
