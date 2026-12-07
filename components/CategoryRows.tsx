"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import CategoryCard from "@/components/CategoryCard";
import type { Category } from "@/lib/products";

// Dos filas que se desplazan juntas hacia los lados (deslizar en celular,
// flechas en computador). El ancho de cada tarjeta se ajusta al dispositivo.
export default function CategoryRows({ categories }: { categories: Category[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        className="-mx-5 grid snap-x snap-proximity auto-cols-[42%] grid-flow-col grid-rows-2 gap-3 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] sm:auto-cols-[30%] md:mx-0 md:auto-cols-[24%] md:gap-4 md:px-0 lg:auto-cols-[19%] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c) => (
          <div key={c.slug} className="snap-start">
            <CategoryCard category={c} className="aspect-square" />
          </div>
        ))}
      </div>

      <div className="mt-5 hidden justify-end gap-2 md:flex">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Anterior"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-primary transition-colors hover:border-accent hover:text-accent"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Siguiente"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-primary transition-colors hover:border-accent hover:text-accent"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
