import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

const createRestaurantSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  address: z.string().trim().min(5).max(1000),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  deliveryFee: z.number().min(0),
  minimumOrder: z.number().min(0),
});

const updateRestaurantSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  address: z.string().trim().min(5).max(1000).optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  deliveryFee: z.number().min(0).optional(),
  minimumOrder: z.number().min(0).optional(),
  isOpen: z.boolean().optional(),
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
      { success: false, message: "Only sellers can create restaurants" },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = createRestaurantSchema.safeParse(body);

    if (!parsed.success) {
      console.error("Restaurant validation error:", parsed.error.flatten());
      return NextResponse.json(
        {
          success: false,
          message: "Invalid restaurant data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
    });

    if (!seller) {
      return NextResponse.json(
        { success: false, message: "Seller profile not found" },
        { status: 404 },
      );
    }

    const existingRestaurant = await prisma.restaurant.findUnique({
      where: { sellerId: seller.id },
    });

    if (existingRestaurant) {
      return NextResponse.json(
        { success: false, message: "Restaurant already exists" },
        { status: 409 },
      );
    }

    const restaurant = await prisma.restaurant.create({
      data: {
        sellerId: seller.id,
        ...parsed.data,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Restaurant created successfully. Awaiting approval.",
        restaurant,
      },
      { status: 201 },
    );
  } catch {
    console.error("Restaurant creation error");
    return NextResponse.json(
      { success: false, message: "Unable to create restaurant" },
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
      { success: false, message: "Only sellers can view their restaurant" },
      { status: 403 },
    );
  }

  try {
    console.log("Fetching restaurant for seller user:", user.id);
    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
    });

    if (!seller) {
      console.log("Seller profile not found for user:", user.id);
      return NextResponse.json(
        { success: false, message: "Seller profile not found" },
        { status: 404 },
      );
    }

    console.log("Seller found:", seller.id);
    const restaurant = await prisma.restaurant.findUnique({
      where: { sellerId: seller.id },
      include: {
        items: true,
      },
    });

    if (!restaurant) {
      console.log("Restaurant not found for seller:", seller.id);
      return NextResponse.json(
        { success: false, message: "Restaurant not found" },
        { status: 404 },
      );
    }

    console.log("Restaurant found:", restaurant.id, restaurant.status);
    return NextResponse.json({
      success: true,
      restaurant,
    });
  } catch (error) {
    console.error("Fetch restaurant error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch restaurant" },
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
      { success: false, message: "Only sellers can update their restaurant" },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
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

    const { name, description, imageUrl, address, latitude, longitude, deliveryFee, minimumOrder, isOpen } = parsed.data;

    // Check if at least one field is provided
    if (name === undefined &&
        description === undefined &&
        imageUrl === undefined &&
        address === undefined &&
        latitude === undefined &&
        longitude === undefined &&
        deliveryFee === undefined &&
        minimumOrder === undefined &&
        isOpen === undefined) {
      return NextResponse.json(
        { success: false, message: "At least one field is required" },
        { status: 400 },
      );
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (address !== undefined) updateData.address = address;
    if (latitude !== undefined) updateData.latitude = latitude;
    if (longitude !== undefined) updateData.longitude = longitude;
    if (deliveryFee !== undefined) updateData.deliveryFee = deliveryFee;
    if (minimumOrder !== undefined) updateData.minimumOrder = minimumOrder;
    if (isOpen !== undefined) updateData.isOpen = isOpen;

    const restaurant = await prisma.restaurant.update({
      where: { id: seller.restaurant.id },
      data: updateData,
    });

    console.log("Restaurant updated:", restaurant.id, "isOpen:", restaurant.isOpen);

    return NextResponse.json({
      success: true,
      message: "Restaurant updated successfully",
      restaurant,
    });
  } catch (error) {
    console.error("Update restaurant error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update restaurant" },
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
      { success: false, message: "Only sellers can delete their restaurant" },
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

    // Check if restaurant has active orders
    const activeOrders = await prisma.order.findMany({
      where: {
        restaurantId: seller.restaurant.id,
        status: {
          in: ["PLACED", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP"],
        },
      },
    });

    if (activeOrders.length > 0) {
      return NextResponse.json(
        { success: false, message: "Cannot delete restaurant with active orders" },
        { status: 400 },
      );
    }

    // Delete restaurant (cascade will delete items)
    await prisma.restaurant.delete({
      where: { id: seller.restaurant.id },
    });

    return NextResponse.json({
      success: true,
      message: "Restaurant deleted successfully",
    });
  } catch (error) {
    console.error("Delete restaurant error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete restaurant" },
      { status: 500 },
    );
  }
}
