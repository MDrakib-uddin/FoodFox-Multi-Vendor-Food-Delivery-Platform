import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

async function seedDatabase() {
  console.log("🌱 Starting database seeding...");

  // Hash passwords
  const customerPassword = await argon2.hash("Customer@123", {
    type: argon2.argon2id,
  });
  const sellerPassword = await argon2.hash("Seller@123", {
    type: argon2.argon2id,
  });
  const riderPassword = await argon2.hash("Rider@123", {
    type: argon2.argon2id,
  });

  // Create Customers
  console.log("Creating customers...");
  const customer1 = await prisma.user.upsert({
    where: { email: "customer1@example.com" },
    update: {},
    create: {
      email: "customer1@example.com",
      passwordHash: customerPassword,
      name: "John Doe",
      phone: "+8801712345678",
      role: "CUSTOMER",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "customer2@example.com" },
    update: {},
    create: {
      email: "customer2@example.com",
      passwordHash: customerPassword,
      name: "Jane Smith",
      phone: "+8801812345678",
      role: "CUSTOMER",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  // Create Addresses for customers
  console.log("Creating addresses...");
  const address1 = await prisma.address.create({
    data: {
      userId: customer1.id,
      label: "Home",
      recipient: "John Doe",
      phone: "+8801712345678",
      addressLine: "House 12, Road 5",
      area: "Dhanmondi",
      city: "Dhaka",
      latitude: 23.7465,
      longitude: 90.3760,
      isDefault: true,
    },
  });

  const address2 = await prisma.address.create({
    data: {
      userId: customer2.id,
      label: "Office",
      recipient: "Jane Smith",
      phone: "+8801812345678",
      addressLine: "Building 10, Floor 5",
      area: "Gulshan",
      city: "Dhaka",
      latitude: 23.7890,
      longitude: 90.4020,
      isDefault: true,
    },
  });

  // Create Sellers
  console.log("Creating sellers...");
  const seller1 = await prisma.user.upsert({
    where: { email: "seller1@example.com" },
    update: {},
    create: {
      email: "seller1@example.com",
      passwordHash: sellerPassword,
      name: "Restaurant Owner 1",
      phone: "+8801912345678",
      role: "SELLER",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  const seller2 = await prisma.user.upsert({
    where: { email: "seller2@example.com" },
    update: {},
    create: {
      email: "seller2@example.com",
      passwordHash: sellerPassword,
      name: "Restaurant Owner 2",
      phone: "+8801922345678",
      role: "SELLER",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  // Create Seller profiles
  const sellerProfile1 = await prisma.seller.upsert({
    where: { userId: seller1.id },
    update: {},
    create: {
      userId: seller1.id,
      businessName: "Burger Palace",
      phone: "+8801912345678",
      address: "House 20, Road 10, Dhanmondi",
      status: "ACTIVE",
    },
  });

  const sellerProfile2 = await prisma.seller.upsert({
    where: { userId: seller2.id },
    update: {},
    create: {
      userId: seller2.id,
      businessName: "Pizza Heaven",
      phone: "+8801922345678",
      address: "Building 5, Gulshan 1",
      status: "ACTIVE",
    },
  });

  // Create Restaurants
  console.log("Creating restaurants...");
  const restaurant1 = await prisma.restaurant.upsert({
    where: { sellerId: sellerProfile1.id },
    update: {},
    create: {
      sellerId: sellerProfile1.id,
      name: "Burger Palace",
      description: "Delicious burgers and fast food",
      imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=500",
      address: "House 20, Road 10, Dhanmondi, Dhaka",
      latitude: 23.7465,
      longitude: 90.3760,
      status: "APPROVED",
      isOpen: true,
      deliveryFee: 50,
      minimumOrder: 200,
    },
  });

  const restaurant2 = await prisma.restaurant.upsert({
    where: { sellerId: sellerProfile2.id },
    update: {},
    create: {
      sellerId: sellerProfile2.id,
      name: "Pizza Heaven",
      description: "Authentic Italian pizza",
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500",
      address: "Building 5, Gulshan 1, Dhaka",
      latitude: 23.7890,
      longitude: 90.4020,
      status: "APPROVED",
      isOpen: true,
      deliveryFee: 60,
      minimumOrder: 300,
    },
  });

  // Create Menus
  console.log("Creating menus...");
  const menu1 = await prisma.menu.create({
    data: {
      restaurantId: restaurant1.id,
      name: "Burgers",
      description: "Our signature burgers",
      sortOrder: 1,
    },
  });

  const menu2 = await prisma.menu.create({
    data: {
      restaurantId: restaurant1.id,
      name: "Sides",
      description: "Fries and other sides",
      sortOrder: 2,
    },
  });

  const menu3 = await prisma.menu.create({
    data: {
      restaurantId: restaurant2.id,
      name: "Pizza",
      description: "Fresh from the oven",
      sortOrder: 1,
    },
  });

  // Create Items
  console.log("Creating items...");
  const item1 = await prisma.item.create({
    data: {
      restaurantId: restaurant1.id,
      menuId: menu1.id,
      name: "Classic Burger",
      description: "Beef patty with fresh vegetables",
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500",
      price: 250,
      status: "AVAILABLE",
    },
  });

  const item2 = await prisma.item.create({
    data: {
      restaurantId: restaurant1.id,
      menuId: menu1.id,
      name: "Cheese Burger",
      description: "Double cheese with beef patty",
      imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=500",
      price: 300,
      status: "AVAILABLE",
    },
  });

  const item3 = await prisma.item.create({
    data: {
      restaurantId: restaurant1.id,
      menuId: menu2.id,
      name: "French Fries",
      description: "Crispy golden fries",
      imageUrl: "https://images.unsplash.com/photo-1573080496987-a199f8cd75c9?w=500",
      price: 100,
      status: "AVAILABLE",
    },
  });

  const item4 = await prisma.item.create({
    data: {
      restaurantId: restaurant2.id,
      menuId: menu3.id,
      name: "Margherita Pizza",
      description: "Classic Italian pizza with tomato and cheese",
      imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500",
      price: 550,
      status: "AVAILABLE",
    },
  });

  const item5 = await prisma.item.create({
    data: {
      restaurantId: restaurant2.id,
      menuId: menu3.id,
      name: "Pepperoni Pizza",
      description: "Loaded with pepperoni",
      imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500",
      price: 650,
      status: "AVAILABLE",
    },
  });

  // Create Riders
  console.log("Creating riders...");
  const rider1 = await prisma.user.upsert({
    where: { email: "rider1@example.com" },
    update: {},
    create: {
      email: "rider1@example.com",
      passwordHash: riderPassword,
      name: "Rider Ahmed",
      phone: "+8801612345678",
      role: "RIDER",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  const rider2 = await prisma.user.upsert({
    where: { email: "rider2@example.com" },
    update: {},
    create: {
      email: "rider2@example.com",
      passwordHash: riderPassword,
      name: "Rider Karim",
      phone: "+8801622345678",
      role: "RIDER",
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  // Create Rider profiles
  await prisma.rider.upsert({
    where: { userId: rider1.id },
    update: {},
    create: {
      userId: rider1.id,
      phone: "+8801612345678",
      address: "House 5, Road 3, Mirpur",
      status: "ACTIVE",
    },
  });

  await prisma.rider.upsert({
    where: { userId: rider2.id },
    update: {},
    create: {
      userId: rider2.id,
      phone: "+8801622345678",
      address: "House 8, Road 10, Uttara",
      status: "ACTIVE",
    },
  });

  // Create sample Orders
  console.log("Creating sample orders...");
  const order1 = await prisma.order.create({
    data: {
      customerId: customer1.id,
      restaurantId: restaurant1.id,
      riderId: rider1.id,
      addressId: address1.id,
      status: "DELIVERED",
      paymentMethod: "COD",
      paymentStatus: "PAID",
      subtotal: 350,
      deliveryFee: 50,
      total: 400,
      deliveryAddress: {
        recipient: "John Doe",
        phone: "+8801712345678",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
      },
      notes: "No onions please",
      placedAt: new Date(Date.now() - 86400000), // 1 day ago
      deliveredAt: new Date(Date.now() - 82800000), // 23 hours ago
      items: {
        create: [
          {
            itemId: item1.id,
            itemName: "Classic Burger",
            unitPrice: 250,
            quantity: 1,
            lineTotal: 250,
          },
          {
            itemId: item3.id,
            itemName: "French Fries",
            unitPrice: 100,
            quantity: 1,
            lineTotal: 100,
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      customerId: customer2.id,
      restaurantId: restaurant2.id,
      addressId: address2.id,
      status: "CONFIRMED",
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      subtotal: 1200,
      deliveryFee: 60,
      total: 1260,
      deliveryAddress: {
        recipient: "Jane Smith",
        phone: "+8801812345678",
        address: "Building 10, Floor 5, Gulshan, Dhaka",
      },
      items: {
        create: [
          {
            itemId: item4.id,
            itemName: "Margherita Pizza",
            unitPrice: 550,
            quantity: 1,
            lineTotal: 550,
          },
          {
            itemId: item5.id,
            itemName: "Pepperoni Pizza",
            unitPrice: 650,
            quantity: 1,
            lineTotal: 650,
          },
        ],
      },
    },
  });

  console.log("✅ Database seeding completed successfully!");
  console.log("\n📊 Summary:");
  console.log("  - 2 Customers");
  console.log("  - 2 Sellers");
  console.log("  - 2 Restaurants");
  console.log("  - 5 Menu Items");
  console.log("  - 2 Riders");
  console.log("  - 2 Orders");
  console.log("\n🔐 Test Credentials:");
  console.log("  Customer: customer1@example.com / Customer@123");
  console.log("  Seller: seller1@example.com / Seller@123");
  console.log("  Rider: rider1@example.com / Rider@123");
}

seedDatabase()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
