"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CreditCard } from "lucide-react";
import { lockScroll } from "@/lib/scroll-lock";

// Aviso de medios de pago. Aparece en CADA carga de la página, a propósito: no
// se guarda que ya se aceptó, ni en sessionStorage ni en localStorage. Navegar
// entre secciones no lo repite (el componente vive en el layout y no se vuelve
// a montar); recargar sí.
const IMAGE = "https://ik.imagekit.io/jmbbfxnqu/treegold/marca/medios-de-pago.png";

const METHODS = ["Addi", "Sistecrédito", "Débito y crédito"];

// Debe sobrevivir a la animación de salida más larga (la del fondo, 700 ms).
const EXIT_MS = 750;

// Casilla que hace de botón "Entendido" (ver más abajo): permite cerrar el
// aviso incluso ANTES de que cargue el JavaScript.
const CHECKBOX_ID = "aviso-pagos-aceptado";

export default function PaymentMethodsModal({ onClosed }: { onClosed?: () => void }) {
  // El aviso ya viene visible en el HTML del servidor y entra con animaciones
  // de CSS (.pm-backdrop-in / .pm-card-in en globals.css): se ve con el
  // primer pintado, sin esperar al JavaScript. `saliendo` cambia a las
  // animaciones de salida; `inDom` retira el nodo cuando terminaron.
  const [saliendo, setSaliendo] = useState(false);
  const [inDom, setInDom] = useState(true);
  const acceptRef = useRef<HTMLInputElement>(null);

  // Bloquea el scroll y lleva el foco al botón mientras el aviso está en
  // pantalla; lo libera apenas empieza la salida.
  useEffect(() => {
    if (saliendo) return;
    // Si el cliente lo cerró antes de que cargara el JavaScript, la casilla
    // ya está marcada y el CSS lo ocultó: no hay nada que bloquear.
    if (acceptRef.current?.checked) {
      setInDom(false);
      return;
    }
    acceptRef.current?.focus();
    return lockScroll();
  }, [saliendo]);

  // Avisa cuando el aviso ya salió del todo (por el botón o porque se cerró
  // antes de cargar el JavaScript): SiteChrome muestra entonces el de la
  // promoción, para que no haya dos ventanas a la vez.
  useEffect(() => {
    if (!inDom) onClosed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inDom]);

  function accept() {
    if (saliendo) return;
    setSaliendo(true);
    setTimeout(() => setInDom(false), EXIT_MS);
  }

  // El aviso es de aceptación obligatoria: no se cierra con Escape, ni al
  // tocar el fondo, ni tabulando hacia la página de atrás.
  function trapKeys(e: React.KeyboardEvent) {
    if (e.key === "Tab" || e.key === "Escape") e.preventDefault();
  }

  if (!inDom) return null;

  // `has-[…:checked]:hidden`: el aviso se oculta con CSS en cuanto su casilla
  // "Entendido" queda marcada. Así funciona antes de hidratar (o si el
  // JavaScript fallara): el aviso nunca puede dejar la página trabada.
  return (
    <div
      onKeyDown={trapKeys}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-primary/55 px-5 py-8 backdrop-blur-md has-[#aviso-pagos-aceptado:checked]:hidden ${
        saliendo ? "pm-backdrop-out pointer-events-none" : "pm-backdrop-in"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="medios-pago-titulo"
        // Sale más rápido que el fondo (500ms contra 700ms): primero se
        // disuelve la tarjeta y después se despeja la tienda. Al entrar lleva
        // un retraso para que el fondo se oscurezca primero.
        className={`flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-[1.125rem] border border-white/25 bg-white/15 p-[3px] shadow-2xl shadow-black/40 ring-1 ring-inset ring-white/10 backdrop-blur-xl md:max-w-md ${
          saliendo ? "pm-card-out" : "pm-card-in"
        }`}
      >
        {/* Dos capas: el marco de arriba es el vidrio translúcido (deja ver la
            tienda borrosa por detrás) y este de adentro es la tarjeta sólida
            con el contenido. El radio interior es el exterior menos el grosor
            del marco, si no las esquinas no encajan. */}
        <div className="min-h-0 overflow-y-auto rounded-[0.9375rem] bg-background">
          {/* Más alto que la foto (4:3 vs 3:2) con `object-contain`: el negro
              ocupa más sin recortar los globos de los extremos. El fondo de la
              imagen ya es negro, así que no se nota el relleno. */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[0.9375rem] bg-black">
            <Image
              src={IMAGE}
              alt="Addi, Sistecrédito y tarjetas débito y crédito"
              fill
              // Sin `priority`: eso metía un preload en el <head> que competía
              // con el banner de la portada (el LCP). `eager` la pide de una
              // vez, porque el aviso se ve desde el primer pintado, pero con
              // prioridad baja EXPLÍCITA: al estar en pantalla, el navegador
              // la subía solo a "alta" y le quitaba ancho de banda al banner
              // (en celular el LCP pasaba de ~0,8 a ~1,3 s de descarga).
              loading="eager"
              fetchPriority="low"
              // Anchos reales de la tarjeta (max-w-sm = 384px, md:max-w-md =
              // 448px), no "100vw": con 100vw una tablet de 768px pedía una
              // imagen del doble de ancho del que de verdad se pinta. En
              // celulares de menos de 432px la tarjeta no llega a 384: ocupa
              // la pantalla menos 48px (px-5 del fondo, p-[3px] y el borde).
              sizes="(max-width: 432px) calc(100vw - 48px), (max-width: 768px) 384px, 448px"
              className="object-contain"
            />
            {/* Funde la foto con la tarjeta: sin esto queda una línea dura
                entre el negro de la imagen y el fondo crema. Baja 1px de más
                (el contenedor lo recorta) porque con el alto en decimales
                quedaba una fila de píxeles negros sin tapar. */}
            <div className="absolute inset-x-0 -bottom-px h-1/3 bg-gradient-to-t from-background via-background/70 to-transparent" />
          </div>

          <div className="px-6 pb-6 pt-2 text-center">
            <p className="eyebrow mb-3 flex items-center justify-center gap-2">
              <CreditCard className="h-3.5 w-3.5" /> Formas de pago
            </p>
            <h2
              id="medios-pago-titulo"
              className="font-serif text-2xl leading-tight text-primary"
            >
              Llévatela hoy, págala a tu ritmo
            </h2>
            <p className="mx-auto mt-3 text-[0.8rem] leading-relaxed text-secondary">
              Paga a crédito con <span className="text-primary">Addi</span> o{" "}
              <span className="text-primary">Sistecrédito</span>, o con tus
              tarjetas débito y crédito.
            </p>

            <ul className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
              {METHODS.map((m) => (
                <li
                  key={m}
                  className="rounded-full border border-border px-3 py-1 text-[0.7rem] font-medium tracking-wide text-secondary"
                >
                  {m}
                </li>
              ))}
            </ul>

            {/* El foco entra aquí solo para poder aceptar con Enter, pero sin
                anillo visible: es el único botón del aviso, así que el borde
                del navegador no orienta a nadie y ensucia el diseño. */}
            {/* El control real es la casilla (invisible pero accesible con
                teclado y lector de pantalla, que la anuncian con el texto de
                la etiqueta); la <label> con aspecto de botón la marca al
                tocarla. Antes era una <label role="button">, y ese rol no
                está permitido en una etiqueta (PageSpeed bajaba la
                accesibilidad). Va DENTRO del diálogo: con aria-modal, lo que
                queda fuera no existe para el lector de pantalla. */}
            <input
              ref={acceptRef}
              type="checkbox"
              id={CHECKBOX_ID}
              className="sr-only"
              // Con JavaScript la casilla no se queda marcada (eso ocultaría
              // el aviso de golpe): se desmarca en el mismo instante y se
              // hace la salida animada.
              onChange={(e) => {
                e.currentTarget.checked = false;
                accept();
              }}
              // Enter no marca casillas por defecto; aquí acepta igual que
              // hacía el botón.
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  accept();
                }
              }}
            />
            <label
              htmlFor={CHECKBOX_ID}
              className="btn-primary mt-6 w-full cursor-pointer select-none py-3"
            >
              Entendido, ver la tienda
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
