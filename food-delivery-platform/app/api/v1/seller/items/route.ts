import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

const createItemSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  price: z.number().min(0),
  menuId: z.string().optional().nullable(),
});

const updateItemSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  price: z.number().min(0).optional(),
  menuId: z.string().optional().nullable(),
  status: z.enum(["AVAILABLE", "UNAVAILABLE"]).optional(),
});

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  if (user.role !== "SELLER") {
    return NextResponse.json(
      { success: false, message: "Only sellers can create items" },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = createItemSchema.safeParse(body);

    if (!parsed.success) {
      console.error("Item validation error:", parsed.error.flatten());
      return NextResponse.json(
        {
          success: false,
          message: "Invalid item data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
      include: { restaurant: true },
    });

    if (!seller || !seller.restaurant) {
      return NextResponse.json(
        { success: false, message: "Restaurant not found" },
        { status: 404 },
      );
    }

    const item = await prisma.item.create({
      data: {
        restaurantId: seller.restaurant.id,
        ...parsed.data,
        status: "AVAILABLE",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Item created successfully",
        item,
      },
      { status: 201 },
    );
  } catch {
    console.error("Item creation error");
    return NextResponse.json(
      { success: false, message: "Unable to create item" },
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

  if (user.role !== "SELLER") {
    return NextResponse.json(
      { success: false, message: "Only sellers can view their items" },
      { status: 403 },
    );
  }

  try {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
      include: { restaurant: true },
    });

    if (!seller || !seller.restaurant) {
      return NextResponse.json(
        { success: false, message: "Restaurant not found" },
        { status: 404 },
      );
    }

    const items = await prisma.item.findMany({
      where: { restaurantId: seller.restaurant.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      items,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to fetch items" },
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

  if (user.role !== "SELLER") {
    return NextResponse.json(
      { success: false, message: "Only sellers can update items" },
      { status: 403 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");

    if (!itemId) {
      return NextResponse.json(
        { success: false, message: "Item ID is required" },
        { status: 400 },
      );
    }

    const body: unknown = await request.json();
    const parsed = updateItemSchema.safeParse(body);

    if (!parsed.success) {
      console.error("Item validation error:", parsed.error.flatten());
      return NextResponse.json(
        {
          success: false,
          message: "Invalid item data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
      include: { restaurant: true },
    });

    if (!seller || !seller.restaurant) {
      return NextResponse.json(
        { success: false, message: "Restaurant not found" },
        { status: 404 },
      );
    }

    // Verify item belongs to seller's restaurant
    const item = await prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      return NextResponse.json(
        { success: false, message: "Item not found" },
        { status: 404 },
      );
    }

    if (item.restaurantId !== seller.restaurant.id) {
      return NextResponse.json(
        { success: false, message: "You can only update your restaurant's items" },
        { status: 403 },
      );
    }

    const { name, description, imageUrl, price, menuId, status } = parsed.data;

    // Check if at least one field is provided
    if (name === undefined &&
        description === undefined &&
        imageUrl === undefined &&
        price === undefined &&
        menuId === undefined &&
        status === undefined) {
      return NextResponse.json(
        { success: false, message: "At least one field is required" },
        { status: 400 },
      );
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (price !== undefined) updateData.price = price;
    if (menuId !== undefined) updateData.menuId = menuId;
    if (status !== undefined) updateData.status = status;

    const updatedItem = await prisma.item.update({
      where: { id: itemId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Item update error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update item" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  if (user.role !== "SELLER") {
    return NextResponse.json(
      { success: false, message: "Only sellers can delete items" },
      { status: 403 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");

    if (!itemId) {
      return NextResponse.json(
        { success: false, message: "Item ID is required" },
        { status: 400 },
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
      include: { restaurant: true },
    });

    if (!seller || !seller.restaurant) {
      return NextResponse.json(
        { success: false, message: "Restaurant not found" },
        { status: 404 },
      );
    }

    // Verify item belongs to seller's restaurant
    const item = await prisma.item.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      return NextResponse.json(
        { success: false, message: "Item not found" },
        { status: 404 },
      );
    }

    if (item.restaurantId !== seller.restaurant.id) {
      return NextResponse.json(
        { success: false, message: "You can only delete your restaurant's items" },
        { status: 403 },
      );
    }

    // Check if item is in any active orders
    const activeOrders = await prisma.orderItem.findMany({
      where: {
        itemId: itemId,
        order: {
          status: {
            in: ["PLACED", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP"],
          },
        },
      },
    });

    if (activeOrders.length > 0) {
      return NextResponse.json(
        { success: false, message: "Cannot delete item that is in active orders" },
        { status: 400 },
      );
    }

    await prisma.item.delete({
      where: { id: itemId },
    });

    return NextResponse.json({
      success: true,
      message: "Item deleted successfully",
    });
  } catch (error) {
    console.error("Item delete error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete item" },
      { status: 500 },
    );
  }
}
