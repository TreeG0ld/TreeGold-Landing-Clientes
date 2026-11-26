"use client";

import { useSyncExternalStore } from "react";
import { isPromoActive } from "@/lib/promo";

// ¿Está vigente la promoción? Se decide en el NAVEGADOR con la hora del
// visitante y no en el servidor: las páginas del catálogo se guardan en caché
// hasta una hora, así que una decisión tomada al generarlas mostraría el
// descuento tarde al empezar o de más al terminar. En el servidor (y en el
// primer pintado) devuelve false, por lo que no hay desajuste de hidratación:
// al montar, React lo corrige solo. Se revisa cada minuto para que quien tenga
// la pestaña abierta vea el cambio en el momento en que empieza o acaba.
function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}

export function usePromo(): boolean {
  return useSyncExternalStore(subscribe, () => isPromoActive(), () => false);
}
