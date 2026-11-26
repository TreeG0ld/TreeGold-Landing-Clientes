"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import SelectionDrawer from "@/components/SelectionDrawer";
import FlyToCart from "@/components/FlyToCart";
import PaymentMethodsModal from "@/components/PaymentMethodsModal";
import PromoNoticeModal from "@/components/PromoNoticeModal";
import CookieNotice from "@/components/CookieNotice";

// El panel /admin tiene su propia navegación (AdminNav) y no debe mostrar
// el navbar/footer/FAB de la tienda pública. La tienda mayorista
// (/mayoristas-<código>) es una página discreta sin marca: tampoco los lleva.
//
// El pie de página llega como prop desde el layout (no se importa aquí) porque
// no necesita interactividad: así se queda renderizado en el servidor en vez
// de viajar como JavaScript al navegador en cada página.
export default function SiteChrome({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  const [paymentsClosed, setPaymentsClosed] = useState(false);
  const isChromeless =
    pathname?.startsWith("/admin") || pathname?.startsWith("/mayoristas-");

  if (isChromeless) return <>{children}</>;

  return (
    <>
      <Navbar />
      <main>{children}</main>
      {footer}
      <WhatsAppFAB />
      <SelectionDrawer />
      <FlyToCart />
      {/* Solo en la tienda pública: el panel /admin y el catálogo mayorista
          quedan fuera por el `isChromeless` de arriba. */}
      <PaymentMethodsModal onClosed={() => setPaymentsClosed(true)} />
      {/* Promoción general: solo después del aviso de pagos, y solo vigente. */}
      {paymentsClosed && <PromoNoticeModal />}
      <CookieNotice />
    </>
  );
}
