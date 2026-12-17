
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashRefreshToken } from "@/lib/auth";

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

    await prisma.refreshSession.updateMany({
      where: {
        tokenHash: hashRefreshToken(parsed.data.refreshToken),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    return NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to log out right now" },
      { status: 500 },
    );
  }
}
