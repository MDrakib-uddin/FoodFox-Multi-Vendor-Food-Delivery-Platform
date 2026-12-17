import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

const updateOrderSchema = z.object({
  status: z.enum(["PICKED_UP", "DELIVERED"]),
});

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
      { success: false, message: "Only riders can view orders" },
      { status: 403 },
    );
  }

  try {
    const orders = await prisma.order.findMany({
      where: {
        riderId: user.id,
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
      { success: false, message: "Unable to fetch orders" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  if (user.role !== "RIDER") {
    return NextResponse.json(
      { success: false, message: "Only riders can update orders" },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = updateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order status",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID is required" },
        { status: 400 },
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 },
      );
    }

    if (order.riderId !== user.id) {
      return NextResponse.json(
        { success: false, message: "You can only update your assigned orders" },
        { status: 403 },
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: parsed.data.status,
        ...(parsed.data.status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch {
    console.error("Order update error");
    return NextResponse.json(
      { success: false, message: "Unable to update order" },
      { status: 500 },
    );
  }
}
