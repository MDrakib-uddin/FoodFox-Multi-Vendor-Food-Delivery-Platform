import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import * as argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import {
  createAccessToken,
  createRefreshSession,
} from "@/lib/auth";

const sellerRegisterSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
  phone: z.string().trim().min(7).max(20),
  businessName: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(500),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = sellerRegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration data",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { name, email, password, phone, businessName, address } = parsed.data;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email or phone already exists",
        },
        { status: 409 },
      );
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone,
        role: "SELLER",
        status: "PENDING",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    await prisma.seller.create({
      data: {
        userId: user.id,
        businessName,
        phone,
        address,
        status: "PENDING",
      },
    });

    const session = await createRefreshSession(user.id, {
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    const accessToken = await createAccessToken(user);

    return NextResponse.json(
      {
        success: true,
        message: "Seller registration successful. Awaiting approval.",
        user,
        accessToken,
        refreshToken: session.refreshToken,
        refreshExpiresAt: session.refreshExpiresAt,
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email or phone already exists",
        },
        { status: 409 },
      );
    }

    console.error("Seller registration error");

    return NextResponse.json(
      { success: false, message: "Unable to register right now" },
      { status: 500 },
    );
  }
}
