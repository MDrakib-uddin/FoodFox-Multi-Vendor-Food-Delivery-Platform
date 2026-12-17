
import { createHash, randomBytes } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function getSecret(name: string): Uint8Array {
  const value = process.env[name];

  if (!value || value.length < 32) {
    throw new Error(`${name} must be configured with a strong secret`);
  }

  return new TextEncoder().encode(value);
}

export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createRefreshToken(): string {
  return randomBytes(48).toString("hex");
}

export async function createAccessToken(user: {
  id: string;
  role: UserRole;
}): Promise<string> {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(getSecret("JWT_ACCESS_SECRET"));
}

export async function createRefreshSession(
  userId: string,
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
  },
) {
  const refreshToken = createRefreshToken();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await prisma.refreshSession.create({
    data: {
      userId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt,
      userAgent: metadata?.userAgent,
      ipAddress: metadata?.ipAddress,
    },
  });

  return {
    refreshToken,
    refreshExpiresAt: expiresAt,
  };
}

export async function getAuthenticatedUser(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice("Bearer ".length).trim();

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      getSecret("JWT_ACCESS_SECRET"),
      { algorithms: ["HS256"] },
    );

    if (
      typeof payload.sub !== "string" ||
      typeof payload.role !== "string" ||
      !Object.values(UserRole).includes(payload.role as UserRole)
    ) {
      return null;
    }

    // Read current account state from the database instead of
    // trusting a potentially outdated role/status in the JWT.
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      return null;
    }

    // CUSTOMER and ADMIN must be ACTIVE
    // SELLER and RIDER can be PENDING (waiting for approval) or ACTIVE
    // SUSPENDED and REJECTED cannot authenticate
    if (user.status === "SUSPENDED" || user.status === "REJECTED") {
      return null;
    }

    if ((user.role === "CUSTOMER" || user.role === "ADMIN") && user.status !== "ACTIVE") {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export async function requireRole(
  request: NextRequest,
  allowedRoles: UserRole[],
) {
  const user = await getAuthenticatedUser(request);

  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return user;
}

export const refreshTokenLifetimeMs = REFRESH_TOKEN_TTL_MS;
