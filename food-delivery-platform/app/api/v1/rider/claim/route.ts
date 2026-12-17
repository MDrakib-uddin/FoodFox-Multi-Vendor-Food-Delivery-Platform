import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

const claimOrderSchema = z.object({
  orderId: z.string(),
});

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  if (user.role !== "RIDER") {
    return NextResponse.json(
      { success: false, message: "Only riders can claim orders" },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = claimOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { orderId } = parsed.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 },
      );
    }

    if (order.status !== "READY_FOR_PICKUP") {
      return NextResponse.json(
        { success: false, message: "Order is not ready for pickup" },
        { status: 400 },
      );
    }

    if (order.riderId) {
      return NextResponse.json(
        { success: false, message: "Order already claimed" },
        { status: 409 },
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        riderId: user.id,
        status: "PICKED_UP",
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
    });

    return NextResponse.json({
      success: true,
      message: "Order claimed successfully",
      order: updatedOrder,
    });
  } catch {
    console.error("Order claim error");
    return NextResponse.json(
      { success: false, message: "Unable to claim order" },
      { status: 500 },
    );
  }
}
