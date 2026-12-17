import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { UserRole } from "@prisma/client";

const updateSellerSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "REJECTED"]),
});

// GET all sellers
export async function GET(request: NextRequest) {
  const user = await requireRole(request, [UserRole.ADMIN]);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const sellers = await prisma.seller.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            createdAt: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      sellers,
    });
  } catch (error: unknown) {
    console.error("Get sellers error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch sellers" },
      { status: 500 },
    );
  }
}

// PATCH update seller status
export async function PATCH(request: NextRequest) {
  const user = await requireRole(request, [UserRole.ADMIN]);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = updateSellerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { searchParams } = new URL(request.url);
    const sellerId = searchParams.get("sellerId");

    if (!sellerId) {
      return NextResponse.json(
        { success: false, message: "Seller ID is required" },
        { status: 400 },
      );
    }

    const { status } = parsed.data;

    const seller = await prisma.seller.update({
      where: { id: sellerId },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
          },
        },
        restaurant: true,
      },
    });

    // Also update the user status to match seller status
    await prisma.user.update({
      where: { id: seller.userId },
      data: { status },
    });

    if (seller.restaurant) {
      if (status === "ACTIVE") {
        await prisma.restaurant.update({
          where: { id: seller.restaurant.id },
          data: { status: "APPROVED" },
        });
      } else if (status === "REJECTED") {
        await prisma.restaurant.update({
          where: { id: seller.restaurant.id },
          data: { status: "REJECTED" },
        });
      } else if (status === "SUSPENDED") {
        await prisma.restaurant.update({
          where: { id: seller.restaurant.id },
          data: { status: "SUSPENDED" },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Seller status updated successfully",
      seller,
    });
  } catch (error: unknown) {
    console.error("Update seller error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update seller" },
      { status: 500 },
    );
  }
}
