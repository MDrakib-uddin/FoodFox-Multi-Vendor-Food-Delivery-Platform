import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { UserRole } from "@prisma/client";

const updateRiderSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED", "REJECTED"]),
});

// GET all riders
export async function GET(request: NextRequest) {
  const user = await requireRole(request, [UserRole.ADMIN]);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const riders = await prisma.rider.findMany({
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
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      riders,
    });
  } catch (error: unknown) {
    console.error("Get riders error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch riders" },
      { status: 500 },
    );
  }
}

// PATCH update rider status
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
    const parsed = updateRiderSchema.safeParse(body);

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
    const riderId = searchParams.get("riderId");

    if (!riderId) {
      return NextResponse.json(
        { success: false, message: "Rider ID is required" },
        { status: 400 },
      );
    }

    const { status } = parsed.data;

    const rider = await prisma.rider.update({
      where: { id: riderId },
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
      },
    });

    // Also update the user status to match rider status
    await prisma.user.update({
      where: { id: rider.userId },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      message: "Rider status updated successfully",
      rider,
    });
  } catch (error: unknown) {
    console.error("Update rider error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update rider" },
      { status: 500 },
    );
  }
}
