import type { Metadata } from "next";
import { Gem, Package } from "lucide-react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import Reveal from "@/components/anim/Reveal";
import { buildGeneralLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Compras mayoristas",
  description:
    "Empieza tu negocio de joyería con TreeGold: inversión inicial desde $550.000 en balinería e insumos, o $1.000.000 en toda la joyería.",
  alternates: { canonical: "/compras-mayoristas" },
};

const plans = [
  {
    icon: Package,
    price: "$550.000",
    title: "Balinería e insumos",
    text: "Inversión inicial para arrancar con balines, herrajes e insumos de joyería.",
  },
  {
    icon: Gem,
    price: "$1.000.000",
    title: "Toda la joyería",
    text: "Cadenas, dijes y todo el surtido de joyería en oro laminado 18k y plata 925.",
  },
];

export default function ComprasMayoristasPage() {
  const wa = buildGeneralLink(
    "¡Hola Joyería TreeGold! Quiero información sobre las compras mayoristas."
  );
  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <Reveal childSelector=".rv" stagger={0.12}>
        <div className="rv mb-12 text-center">
          <p className="eyebrow mb-3">Distribuidores</p>
          <h1 className="text-5xl md:text-6xl">Compras mayoristas</h1>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-secondary">
            Empieza o haz crecer tu negocio de joyería con nosotros. Elige la
            inversión inicial que se ajuste a ti:
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {plans.map(({ icon: Icon, price, title, text }) => (
            <div key={title} className="rv rounded-3xl border border-border p-8 text-center">
              <Icon className="mx-auto h-8 w-8 text-accent" strokeWidth={1.4} />
              <p className="mt-4 text-xs uppercase tracking-luxe text-accent">Inversión inicial</p>
              <p className="mt-2 font-serif text-5xl text-primary">{price}</p>
              <h2 className="mt-4 text-2xl">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary">{text}</p>
            </div>
          ))}
        </div>

        <div className="rv mx-auto mt-12 max-w-md">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-3 rounded-full bg-[#25D366] px-8 py-5 text-base font-semibold text-white transition-all duration-300 ease-luxe hover:brightness-105 active:scale-[0.98]"
          >
            <WhatsAppIcon className="h-6 w-6" />
            Quiero comprar al por mayor
          </a>
        </div>
      </Reveal>
    </div>
  );
}
