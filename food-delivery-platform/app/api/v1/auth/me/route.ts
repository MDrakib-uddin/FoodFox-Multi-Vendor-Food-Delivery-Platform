import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  let profileUser = user;

  // Self-heal: restaurant approved in admin but seller user still PENDING
  if (user.role === "SELLER" && user.status === "PENDING") {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
      include: {
        restaurant: { select: { status: true } },
      },
    });

    const shouldActivate =
      seller?.status === "ACTIVE" ||
      seller?.restaurant?.status === "APPROVED";

    if (shouldActivate) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { status: "ACTIVE" },
        }),
        prisma.seller.update({
          where: { userId: user.id },
          data: { status: "ACTIVE" },
        }),
      ]);

      profileUser = { ...user, status: "ACTIVE" };
    }
  }

  return NextResponse.json(
    { success: true, user: profileUser },
    { headers: { "Cache-Control": "no-store" } },
  );
}
