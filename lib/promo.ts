// Promoción general de la tienda pública: un porcentaje de descuento en TODAS
// las piezas durante unas fechas. Módulo puro (sin servidor ni navegador) para
// que la misma regla sirva en los tres sitios donde importa: lo que se ve en
// el catálogo y el carrito (navegador), y lo que de verdad se cobra en
// /api/checkout (servidor). El catálogo mayorista NO la usa: sus precios son de
// costo y se negocian aparte.
//
// Para una promoción nueva basta con cambiar este objeto y desplegar.

export const STOREWIDE_PROMO = {
  percent: 10,
  // Hora de Colombia (UTC-5, sin horario de verano): del primer segundo del 25
  // de noviembre al último del 3 de diciembre.
  startsAt: "2026-11-25T00:00:00-05:00",
  endsAt: "2026-12-03T23:59:59.999-05:00",
  // Textos para mostrar, escritos aquí para que no se desfasen de las fechas.
  rangeLabel: "Del 25 de noviembre al 3 de diciembre",
  // Aclaración que acompaña al descuento en el aviso, el carrito y el pago.
  exclusions: "No aplica en la sección Promociones ni en compras a crédito (Addi o Sistecrédito).",
} as const;

const START_MS = Date.parse(STOREWIDE_PROMO.startsAt);
const END_MS = Date.parse(STOREWIDE_PROMO.endsAt);

/** ¿Está vigente la promoción en este instante? */
export function isPromoActive(now: number = Date.now()): boolean {
  return now >= START_MS && now <= END_MS;
}

/** Precio con el descuento aplicado, en pesos enteros (como todos los precios). */
export function promoPrice(price: number): number {
  return Math.round(price * (1 - STOREWIDE_PROMO.percent / 100));
}

/**
 * Precio que corresponde HOY: con descuento si la promo está vigente, si no el
 * normal. Las piezas de la sección Promociones (`isPromo`) quedan fuera: ya
 * traen su propio descuento (precio y precio original, se editan en /admin) y
 * el 10% no se suma encima.
 */
export function currentPrice(
  price: number,
  isPromo: boolean = false,
  now: number = Date.now()
): number {
  return isPromo || !isPromoActive(now) ? price : promoPrice(price);
}
