import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { UserRole } from "@prisma/client";

// GET all customers
export async function GET(request: NextRequest) {
  const user = await requireRole(request, [UserRole.ADMIN]);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const customers = await prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            customerOrders: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      customers,
    });
  } catch (error: unknown) {
    console.error("Get customers error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch customers" },
      { status: 500 },
    );
  }
}
