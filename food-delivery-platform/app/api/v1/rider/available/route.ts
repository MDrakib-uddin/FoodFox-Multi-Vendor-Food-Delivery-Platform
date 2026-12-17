import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  if (user.role !== "RIDER") {
    return NextResponse.json(
      { success: false, message: "Only riders can view available orders" },
      { status: 403 },
    );
  }

  try {
    const orders = await prisma.order.findMany({
      where: {
        status: "READY_FOR_PICKUP",
        riderId: null,
      },
      include: {
        items: true,
        restaurant: true,
        customer: {
          select: {
            name: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to fetch available orders" },
      { status: 500 },
    );
  }
}
