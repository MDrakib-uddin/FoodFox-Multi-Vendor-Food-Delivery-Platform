import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

const createOrderSchema = z.object({
  restaurantId: z.string(),
  items: z.array(
    z.object({
      itemId: z.string(),
      quantity: z.number().int().min(1),
    })
  ),
  addressId: z.string().optional(),
  deliveryAddress: z.object({
    recipient: z.string(),
    phone: z.string(),
    addressLine: z.string(),
    area: z.string(),
    city: z.string(),
  }),
  notes: z.string().nullable().optional(),
});

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  if (user.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Only customers can place orders" },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    console.log("Order request body:", body);
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      console.error("Order validation error:", parsed.error.flatten());
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { restaurantId, items, addressId, deliveryAddress, notes } = parsed.data;

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant || restaurant.status !== "APPROVED" || !restaurant.isOpen) {
      return NextResponse.json(
        { success: false, message: "Restaurant is not available" },
        { status: 400 },
      );
    }

    const itemIds = items.map((i) => i.itemId);
    const itemsFromDb = await prisma.item.findMany({
      where: { id: { in: itemIds }, restaurantId },
    });

    if (itemsFromDb.length !== itemIds.length) {
      return NextResponse.json(
        { success: false, message: "Some items are not available" },
        { status: 400 },
      );
    }

    let subtotal = 0;
    const orderItems = items.map((item) => {
      const itemFromDb = itemsFromDb.find((i) => i.id === item.itemId);
      if (!itemFromDb) throw new Error("Item not found");

      const lineTotal = Number(itemFromDb.price) * item.quantity;
      subtotal += lineTotal;

      return {
        itemId: item.itemId,
        itemName: itemFromDb.name,
        unitPrice: itemFromDb.price,
        quantity: item.quantity,
        lineTotal,
      };
    });

    const deliveryFee = restaurant.deliveryFee;
    const total = subtotal + Number(deliveryFee);

    const order = await prisma.order.create({
      data: {
        customerId: user.id,
        restaurantId,
        addressId,
        status: "PLACED",
        paymentMethod: "COD",
        paymentStatus: "PENDING",
        subtotal,
        deliveryFee,
        total,
        deliveryAddress,
        notes,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: true,
        restaurant: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order,
      },
      { status: 201 },
    );
  } catch {
    console.error("Order creation error");
    return NextResponse.json(
      { success: false, message: "Unable to place order" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  try {
    const orders = await prisma.order.findMany({
      where: {
        customerId: user.id,
      },
      include: {
        items: true,
        restaurant: true,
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
