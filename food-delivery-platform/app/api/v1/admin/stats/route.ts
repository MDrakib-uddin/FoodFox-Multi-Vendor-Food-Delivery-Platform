import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { UserRole } from "@prisma/client";

// GET dashboard stats
export async function GET(request: NextRequest) {
  const user = await requireRole(request, [UserRole.ADMIN]);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const stats = await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.user.count({ where: { role: "SELLER" } }),
      prisma.user.count({ where: { role: "RIDER" } }),
      prisma.restaurant.count(),
      prisma.order.count(),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.order.count({ where: { status: "PLACED" } }),
    ]);

    const [
      customerCount,
      sellerCount,
      riderCount,
      restaurantCount,
      orderCount,
      deliveredCount,
      pendingCount,
    ] = stats;

    return NextResponse.json({
      success: true,
      stats: {
        customers: customerCount,
        sellers: sellerCount,
        riders: riderCount,
        restaurants: restaurantCount,
        orders: orderCount,
        deliveredOrders: deliveredCount,
        pendingOrders: pendingCount,
      },
    });
  } catch (error: unknown) {
    console.error("Get stats error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch stats" },
      { status: 500 },
    );
  }
}
