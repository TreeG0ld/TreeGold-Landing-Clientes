import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/products";

export default function CategoryCard({
  category,
  className = "",
}: {
  category: Category;
  className?: string;
}) {
  return (
    <Link
      href={`/coleccion?categoria=${category.slug}`}
      className={`group relative block overflow-hidden rounded-2xl ${className}`}
    >
      <Image
        src={category.image}
        alt={category.name}
        fill
        // Anchos reales de la tarjeta en el carrusel (CategoryCarousel):
        // 58% en celular, 38% desde sm, 24% desde lg. Con "100vw, 50vw" el
        // celular descargaba la foto casi al doble de lo que se pinta.
        sizes="(max-width: 640px) 42vw, (max-width: 768px) 30vw, (max-width: 1024px) 24vw, 19vw"
        className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3.5 md:p-6">
        <div>
          <h3 className="font-serif text-2xl text-white md:text-3xl">{category.name}</h3>
          <p className="mt-1 hidden max-w-xs text-sm text-white/75 sm:block">
            {category.description}
          </p>
        </div>
        <span className="hidden h-11 w-11 shrink-0 sm:flex items-center justify-center rounded-full glass text-primary transition-all duration-300 group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>
    </Link>
  );
}
