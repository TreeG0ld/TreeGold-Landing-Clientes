import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

// Marca o desmarca un pedido como despachado. Solo toca shippedAt.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (typeof body?.shipped !== "boolean") {
    return NextResponse.json({ error: "Falta 'shipped'" }, { status: 400 });
  }
  try {
    const order = await prisma.order.update({
      where: { id },
      data: { shippedAt: body.shipped ? new Date() : null },
      select: { shippedAt: true },
    });
    return NextResponse.json({ shippedAt: order.shippedAt });
  } catch {
    return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });
  }
}
