
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import * as argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import {
  createAccessToken,
  createRefreshSession,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

export async function POST(request: NextRequest) {
  // Handle preflight
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  try {
    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Valid email and password are required" },
        {
          status: 400,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
          },
        },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });

    // Use the same response for unknown email and wrong password.
    if (
      !user ||
      !(await argon2.verify(user.passwordHash, parsed.data.password))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password" },
        {
          status: 401,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
          },
        },
      );
    }

    // CUSTOMER and ADMIN must be ACTIVE
    // SELLER and RIDER can be PENDING (waiting for approval) or ACTIVE
    // SUSPENDED and REJECTED cannot authenticate
    if (user.status === "SUSPENDED" || user.status === "REJECTED") {
      return NextResponse.json(
        { success: false, message: "This account is not active" },
        {
          status: 403,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
          },
        },
      );
    }

    if ((user.role === "CUSTOMER" || user.role === "ADMIN") && user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "This account is not active" },
        {
          status: 403,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
          },
        },
      );
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
    };

    const session = await createRefreshSession(user.id, {
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    const accessToken = await createAccessToken(safeUser);

    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: safeUser,
        accessToken,
        refreshToken: session.refreshToken,
        refreshExpiresAt: session.refreshExpiresAt,
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
      },
    );
  } catch {
    console.error("Login error");

    return NextResponse.json(
      { success: false, message: "Unable to log in right now" },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
      },
    );
  }
}
