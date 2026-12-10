"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Aviso de cookies. Google Analytics las usa y la ley colombiana de protección
// de datos pide informarlo.
//
// Es una FRANJA y no una ventana a propósito: la tienda ya abre un aviso
// obligatorio de medios de pago en cada carga, y encadenar dos ventanas antes
// de que el cliente vea una sola joya espanta gente. Esta no bloquea nada.
//
// En MÓVIL va en una sola línea baja (texto corto + botón al lado), no apilada:
// una franja alta tapaba la fila de precios y los clientes se quejaban. El
// detalle completo vive en /privacidad.
const SEEN_KEY = "treegold-cookies-visto";

export default function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(SEEN_KEY)) setVisible(true);
    } catch {
      // Navegación privada o almacenamiento bloqueado: no se muestra. Es
      // preferible a insistir en cada carga con un aviso que no se puede
      // recordar.
    }
  }, []);

  function accept() {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Si no se puede guardar, se cierra igual en esta visita.
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      // z-40 es el mismo del botón de WhatsApp, y por debajo del aviso de
      // pagos (z-100): mientras ese esté abierto, esta franja no compite.
      // El margen derecho en escritorio deja libre el botón de WhatsApp.
      className="glass fixed inset-x-0 bottom-0 z-40 border-t border-border px-4 py-2 md:bottom-4 md:left-4 md:right-28 md:rounded-2xl md:border md:px-5 md:py-3"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="text-[11px] leading-snug text-secondary md:text-xs md:leading-relaxed">
          Usamos cookies para mejorar la tienda. Mira nuestra{" "}
          <Link href="/privacidad" className="underline underline-offset-2 hover:text-accent">
            política de datos
          </Link>
          .
        </p>
        <button
          onClick={accept}
          className="shrink-0 cursor-pointer rounded-full bg-primary px-4 py-1.5 text-[11px] font-medium tracking-wide text-on-primary transition-colors duration-300 hover:bg-accent md:px-5 md:py-2 md:text-xs"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
