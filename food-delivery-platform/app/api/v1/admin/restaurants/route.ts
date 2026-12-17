import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { UserRole } from "@prisma/client";

const updateRestaurantSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]),
  isOpen: z.boolean().optional(),
});

// GET all restaurants
export async function GET(request: NextRequest) {
  const user = await requireRole(request, [UserRole.ADMIN]);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const restaurants = await prisma.restaurant.findMany({
      include: {
        seller: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      restaurants,
    });
  } catch (error: unknown) {
    console.error("Get restaurants error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch restaurants" },
      { status: 500 },
    );
  }
}

// PATCH update restaurant status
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
    console.log("Update restaurant request body:", body);

    const parsed = updateRestaurantSchema.safeParse(body);

    if (!parsed.success) {
      console.error("Restaurant update validation error:", parsed.error.flatten());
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
    const restaurantId = searchParams.get("restaurantId");

    console.log("Restaurant ID from query:", restaurantId);

    if (!restaurantId) {
      return NextResponse.json(
        { success: false, message: "Restaurant ID is required" },
        { status: 400 },
      );
    }

    const { status, isOpen } = parsed.data;
    console.log("Updating restaurant with status:", status, "isOpen:", isOpen);

    const restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        ...(status !== undefined && { status }),
        ...(isOpen !== undefined && { isOpen }),
      },
      include: {
        seller: {
          include: {
            user: true,
          },
        },
      },
    });

    // Keep seller + user account status in sync when admin changes restaurant status
    if (status !== undefined) {
      const sellerAccountStatus =
        status === "APPROVED"
          ? "ACTIVE"
          : status === "REJECTED"
            ? "REJECTED"
            : status === "SUSPENDED"
              ? "SUSPENDED"
              : "PENDING";

      if (sellerAccountStatus !== "PENDING") {
        await prisma.$transaction([
          prisma.seller.update({
            where: { id: restaurant.sellerId },
            data: { status: sellerAccountStatus },
          }),
          prisma.user.update({
            where: { id: restaurant.seller.userId },
            data: { status: sellerAccountStatus },
          }),
        ]);
      }
    }

    console.log("Restaurant updated successfully:", restaurant.id);

    return NextResponse.json({
      success: true,
      message: "Restaurant updated successfully",
      restaurant,
    });
  } catch (error: unknown) {
    console.error("Update restaurant error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update restaurant" },
      { status: 500 },
    );
  }
}
