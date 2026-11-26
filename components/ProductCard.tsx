"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/products";
import { useSelection } from "@/lib/store";
import { formatCOP } from "@/lib/format";
import { flyToCart } from "@/lib/flyToCart";
import { useAddCooldown } from "@/lib/useAddCooldown";
import { promoPrice, STOREWIDE_PROMO } from "@/lib/promo";
import { usePromo } from "@/lib/usePromo";

// "index" escalona la entrada (cascada): cada tarjeta espera su turno.
// Se usa módulo 8 para que las filas de más abajo (que aparecen al hacer
// scroll) no acumulen esperas eternas.
export default function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const add = useSelection((s) => s.add);
  // El 10% general no aplica a las piezas de Promociones: esas conservan su
  // propio descuento (precio y precio original).
  const promo = usePromo() && !product.isPromo;
  const { remaining, claim } = useAddCooldown();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!claim()) return;
    const btn = e.currentTarget as HTMLElement;
    const r = btn.getBoundingClientRect();
    // La foto de esta misma tarjeta: el botón vive dentro de su recuadro.
    const foto = btn.parentElement?.querySelector("img");
    flyToCart(r.left + r.width / 2, r.top + r.height / 2, product.images[0], foto);
    add({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      isPromo: product.isPromo,
      size: product.sizes?.[0],
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.35, ease: [0.65, 0, 0.35, 1], delay: (index % 8) * 0.035 }}
      className="group"
    >
      <Link href={`/producto/${product.slug}`} className="block">
        <div className="card-photo relative aspect-square overflow-hidden rounded-2xl bg-white">
          {/* Cuadrada como el 88% de las fotos de producto: la foto llena la
              tarjeta de borde a borde, sin rellenos ni márgenes. Las pocas que
              no son cuadradas se recortan un poco al centro. */}
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
          />
          {/* Overlay gradient on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {product.gemstone && (
            <span className="absolute left-3 top-3 rounded-full glass px-3 py-1 text-[0.65rem] font-medium uppercase tracking-wide text-primary">
              {product.gemstone}
            </span>
          )}

          {/* Add button reveal */}
          <button
            onClick={handleAdd}
            aria-label={`Agregar ${product.name} a mi selección`}
            className="absolute bottom-3 right-3 flex h-11 w-11 translate-y-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg transition-all duration-400 ease-luxe hover:bg-accent md:translate-y-3 md:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 cursor-pointer"
          >
            <Plus className="h-5 w-5" />
          </button>

          {remaining > 0 && (
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              role="status"
              className="absolute bottom-4 left-3 right-16 truncate rounded-full bg-primary/90 px-3 py-1.5 text-center text-[0.68rem] font-medium text-on-primary"
            >
              Espera {remaining} {remaining === 1 ? "segundo" : "segundos"}
            </motion.span>
          )}
        </div>

        <div className="mt-4 px-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-serif text-xl leading-tight transition-colors duration-300 group-hover:text-accent truncate pr-2">
              {product.name}
            </h3>
            <div className="flex flex-col items-end">
              <span
                className={`shrink-0 text-sm font-medium ${promo ? "text-accent" : "text-secondary"}`}
              >
                {formatCOP(promo ? promoPrice(product.price) : product.price)}
              </span>
              {promo ? (
                // Con la promoción general, lo tachado es el precio de lista.
                <span className="text-xs text-secondary/80 line-through decoration-destructive/40">
                  {formatCOP(product.price)}
                </span>
              ) : (
                product.isPromo && product.originalPrice && product.originalPrice > product.price && (
                // /80 y no /50: con menos intensidad no llegaba al contraste
                // mínimo (4,5:1) sobre el fondo crema de Promociones.
                <span className="text-xs text-secondary/80 line-through decoration-destructive/40">
                  {formatCOP(product.originalPrice)}
                </span>
                )
              )}
            </div>
          </div>
          <p className="mt-1 text-xs uppercase tracking-wide text-secondary/80">
            {[product.material, product.size].filter(Boolean).join(" · ")}
            {promo ? (
              <span className="ml-2 font-semibold text-red-700">-{STOREWIDE_PROMO.percent}%</span>
            ) : (
              product.isPromo && product.originalPrice && product.originalPrice > product.price && (
              // red-700 y no `destructive` (red-600): este texto es chico y
              // sobre el fondo crema no alcanzaba el contraste mínimo.
              <span className="ml-2 font-semibold text-red-700">
                -{Math.round((1 - product.price / product.originalPrice) * 100)}%
              </span>
              )
            )}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
