
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  refreshTokenLifetimeMs,
} from "@/lib/auth";

const schema = z.object({
  refreshToken: z.string().min(1).max(500),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Refresh token is required" },
        { status: 400 },
      );
    }

    const oldHash = hashRefreshToken(parsed.data.refreshToken);

    const session = await prisma.refreshSession.findUnique({
      where: { tokenHash: oldHash },
      include: {
        user: {
          select: {
            id: true,
            role: true,
            status: true,
          },
        },
      },
    });

    const now = new Date();

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= now ||
      session.user.status !== "ACTIVE"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired refresh token" },
        { status: 401 },
      );
    }

    const newRefreshToken = createRefreshToken();
    const newExpiresAt = new Date(Date.now() + refreshTokenLifetimeMs);

    // Atomic rotation: only one request can revoke this active session.
    const rotated = await prisma.$transaction(async (tx) => {
      const result = await tx.refreshSession.updateMany({
        where: {
          id: session.id,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: { revokedAt: now },
      });

      if (result.count !== 1) {
        return false;
      }

      await tx.refreshSession.create({
        data: {
          userId: session.user.id,
          tokenHash: hashRefreshToken(newRefreshToken),
          expiresAt: newExpiresAt,
          userAgent: request.headers.get("user-agent") ?? undefined,
        },
      });

      return true;
    });

    if (!rotated) {
      return NextResponse.json(
        { success: false, message: "Refresh token has already been used" },
        { status: 401 },
      );
    }

    const accessToken = await createAccessToken(session.user);

    return NextResponse.json(
      {
        success: true,
        accessToken,
        refreshToken: newRefreshToken,
        refreshExpiresAt: newExpiresAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    console.error("Token refresh error");

    return NextResponse.json(
      { success: false, message: "Unable to refresh session" },
      { status: 500 },
    );
  }
}
