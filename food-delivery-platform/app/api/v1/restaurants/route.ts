import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const restaurants = await prisma.restaurant.findMany({
      where: {
        status: "APPROVED",
        isOpen: true,
      },
      include: {
        seller: {
          include: {
            user: true,
          },
        },
        items: {
          where: {
            status: "AVAILABLE",
          },
          take: 5,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      restaurants,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to fetch restaurants" },
      { status: 500 },
    );
  }
}
