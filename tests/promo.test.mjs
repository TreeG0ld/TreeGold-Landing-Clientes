// Tests UNITARIOS de lib/promo.ts — promoción general del 10%.
import test from "node:test";
import assert from "node:assert/strict";

const { isPromoActive, promoPrice, currentPrice, STOREWIDE_PROMO } = await import("../lib/promo.ts");

// Hora de Colombia (UTC-5).
const co = (s) => Date.parse(`${s}-05:00`);

test("promo: vigente del 25 de noviembre al 3 de diciembre, hora de Colombia", () => {
  assert.equal(isPromoActive(co("2026-11-24T23:59:59")), false);
  assert.equal(isPromoActive(co("2026-11-25T00:00:00")), true);
  assert.equal(isPromoActive(co("2026-12-01T12:00:00")), true);
  assert.equal(isPromoActive(co("2026-12-03T23:59:59")), true);
  assert.equal(isPromoActive(co("2026-12-04T00:00:00")), false);
});

test("promo: 10% de descuento en pesos enteros", () => {
  assert.equal(STOREWIDE_PROMO.percent, 10);
  assert.equal(promoPrice(100000), 90000);
  assert.equal(promoPrice(45900), 41310);
  // Redondea al peso, nunca deja decimales (Wompi recibe centavos exactos).
  assert.equal(Number.isInteger(promoPrice(12345)), true);
});

test("promo: currentPrice solo descuenta dentro de las fechas", () => {
  assert.equal(currentPrice(100000, false, co("2026-11-20T10:00:00")), 100000);
  assert.equal(currentPrice(100000, false, co("2026-11-28T10:00:00")), 90000);
  assert.equal(currentPrice(100000, false, co("2026-12-10T10:00:00")), 100000);
});

test("promo: las piezas de la sección Promociones no reciben el 10%", () => {
  assert.equal(currentPrice(100000, true, co("2026-11-28T10:00:00")), 100000);
  assert.equal(currentPrice(100000, false, co("2026-11-28T10:00:00")), 90000);
});
