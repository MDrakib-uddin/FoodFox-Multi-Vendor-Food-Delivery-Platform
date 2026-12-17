import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function createAdmin() {
  const email = "admin@fooddelivery.com";
  const password = "Admin@123456";
  const name = "Super Admin";

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  const admin = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      name,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  console.log("Admin user created/updated:");
  console.log("Email:", email);
  console.log("Password:", password);
  console.log("User ID:", admin.id);
}

createAdmin()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
