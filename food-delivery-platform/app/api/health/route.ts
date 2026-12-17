import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      success: true,
      message: "Food Delivery API is running",
      database: "connected",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        database: "disconnected",
      },
      { status: 503 },
    );
  }
}