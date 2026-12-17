# 🦊 FoodFox — Multi-Vendor Food Delivery Platform

A full-stack, multi-vendor food ordering and delivery ecosystem built with **Next.js (App Router)**, **PostgreSQL + Prisma ORM**, and three dedicated **Flutter** client applications for **Customers**, **Sellers**, and **Delivery Riders**, paired with a **Super Admin Web Portal**.

---

## 📋 Table of Contents

- [Architecture](#-architecture)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
  - [Super Admin Web Portal](#super-admin-web-portal)
  - [Customer App (Flutter)](#customer-app-flutter)
  - [Seller App (Flutter)](#seller-app-flutter)
  - [Rider App (Flutter)](#rider-app-flutter)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Order Lifecycle](#-order-lifecycle)
- [API Overview](#-api-overview)
- [Getting Started](#-getting-started)
- [Demo Credentials](#-demo-credentials)
- [Additional Documentation](#-additional-documentation)

---

## 🏗️ Architecture

```text
Customer App (Flutter) ──┐
Seller App (Flutter)   ──┼── HTTP / JSON (REST) ──▶ Next.js 16 App Router
Rider App (Flutter)    ──┤                           ├─ Versioned API (/api/v1/*)
Super Admin Web Portal ──┘                           ├─ JWT + Argon2 Auth & RBAC
                                                     └─ Prisma ORM ──▶ PostgreSQL
```

---

## ✨ Key Features

### 🛒 Customer App (`customer_app/`)
- Account registration and JWT-based authentication
- Browse approved & open restaurants with location and delivery fee details
- Explore restaurant menus and item details
- Interactive shopping cart with quantity adjustments and order placement
- Real-time order history and status tracking

### 🍽️ Seller App (`seller_app/`)
- Seller onboarding with business profile details
- Restaurant management dashboard with approval badge & open/closed status toggle
- Full menu item CRUD with image upload (`image_picker` + `/api/v1/seller/upload`)
- Incoming order management across preparation stages (`CONFIRMED` → `PREPARING` → `READY_FOR_PICKUP`)

### 🛵 Rider App (`rider_app/`)
- Rider registration and authentication
- View available orders ready for pickup
- Claim delivery orders and manage assigned deliveries
- Update order status through `PICKED_UP` and `DELIVERED`

### 🛡️ Super Admin Web Portal (`food-delivery-platform/app/admin/`)
- Overview dashboard with live counts for customers, sellers, riders, restaurants, and orders
- Approve, reject, or suspend seller and rider accounts
- Monitor and toggle restaurant availability and approval status
- View customer directory and filter/inspect all platform orders
- Audit logging (`AuditLog`) and refresh session management (`RefreshSession`)

---

## 📸 Screenshots

### Super Admin Web Portal

| Admin Login | Super Admin Dashboard |
| :---: | :---: |
| <img src="Screenshots/admin_login.png" alt="Admin Login" width="420" /> | <img src="Screenshots/admin_dashboard.png" alt="Admin Dashboard" width="420" /> |

| Manage Sellers | Manage Riders |
| :---: | :---: |
| <img src="Screenshots/admin_seller.png" alt="Manage Sellers" width="420" /> | <img src="Screenshots/admin_rider.png" alt="Manage Riders" width="420" /> |

| Manage Restaurants | Manage Customers |
| :---: | :---: |
| <img src="Screenshots/admin_restu.png" alt="Manage Restaurants" width="420" /> | <img src="Screenshots/admin_customer.png" alt="Manage Customers" width="420" /> |

<details>
<summary>View Admin Orders Management Screenshot</summary>

| Manage Orders |
| :---: |
| <img src="Screenshots/admin_order.png" alt="Manage Orders" width="840" /> |

</details>

---

### Customer App (Flutter)

| Login | Register | Restaurant List |
| :---: | :---: | :---: |
| <img src="Screenshots/cust_login.png" alt="Customer Login" width="220" /> | <img src="Screenshots/cust_register.png" alt="Customer Register" width="220" /> | <img src="Screenshots/cust_home.png" alt="Customer Home" width="220" /> |

| Restaurant Menu | Shopping Cart | Order History |
| :---: | :---: | :---: |
| <img src="Screenshots/cust_menu.png" alt="Customer Menu" width="220" /> | <img src="Screenshots/cust_cart.png" alt="Customer Cart" width="220" /> | <img src="Screenshots/cust_order.png" alt="Customer Orders" width="220" /> |

---

### Seller App (Flutter)

| Login | Register | Restaurant Dashboard | Menu Items |
| :---: | :---: | :---: | :---: |
| <img src="Screenshots/seller_login.png" alt="Seller Login" width="200" /> | <img src="Screenshots/seller_register.png" alt="Seller Register" width="200" /> | <img src="Screenshots/seller_home.png" alt="Seller Home" width="200" /> | <img src="Screenshots/seller_menu.png" alt="Seller Menu" width="200" /> |

| Add Menu Item | Edit Menu Item | Seller Orders |
| :---: | :---: | :---: |
| <img src="Screenshots/seller_additem.png" alt="Seller Add Item" width="220" /> | <img src="Screenshots/seller_edititem.png" alt="Seller Edit Item" width="220" /> | <img src="Screenshots/seller_order.png" alt="Seller Orders" width="220" /> |

---

### Rider App (Flutter)

| Login | Register | Available Orders | My Deliveries |
| :---: | :---: | :---: | :---: |
| <img src="Screenshots/rider_login.png" alt="Rider Login" width="200" /> | <img src="Screenshots/rider_register.png" alt="Rider Register" width="200" /> | <img src="Screenshots/rider_home.png" alt="Rider Home" width="200" /> | <img src="Screenshots/rider_order.png" alt="Rider Orders" width="200" /> |

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend & Admin Portal** | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| **Database & ORM** | PostgreSQL 15+, Prisma ORM (`@prisma/client`) |
| **Authentication & Security** | JWT (`jose`), Argon2id password hashing (`argon2`), Zod validation |
| **Mobile / Cross-Platform Apps** | Flutter, Dart, `provider`, `http`, `shared_preferences`, `image_picker` |

---

## 📁 Project Structure

```text
foodfox-multivendor/
├── food-delivery-platform/        # Next.js REST API + Super Admin Portal
│   ├── app/
│   │   ├── admin/                 # Admin dashboard, sellers, riders, restaurants, customers, orders
│   │   └── api/
│   │       ├── health/            # Database health check endpoint
│   │       └── v1/                # Versioned REST API (auth, restaurants, orders, seller, rider, admin)
│   ├── lib/                       # JWT auth utilities and Prisma client
│   ├── prisma/                    # Prisma schema & migrations
│   ├── public/uploads/            # Uploaded food & restaurant images
│   └── scripts/                   # Admin creation, seeding, and DB cleanup scripts
├── customer_app/                  # Flutter Customer Application
├── seller_app/                    # Flutter Seller Application
├── rider_app/                     # Flutter Rider Application
├── Screenshots/                   # UI screenshots across all 4 portals
├── PROJECT_STRUCTURE.md           # Detailed directory & API breakdown
├── PROJECT_REPORT.md              # Full technical system report
└── WINDOWS_SETUP.md               # Windows-specific setup instructions
```

---

## 🔄 Order Lifecycle

```text
PLACED ──▶ CONFIRMED ──▶ PREPARING ──▶ READY_FOR_PICKUP ──▶ PICKED_UP ──▶ DELIVERED
   │
   └──▶ CANCELLED
```

---

## 🔌 API Overview

All API routes are exposed under `/api/v1/`:

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `POST /auth/register`, `POST /auth/seller`, `POST /auth/rider`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| **Customer** | `GET /restaurants`, `GET /orders`, `POST /orders` |
| **Seller** | `GET/POST /seller/restaurants`, `GET/POST /seller/items`, `GET/PATCH /seller/orders`, `POST /seller/upload` |
| **Rider** | `GET /rider/available`, `POST /rider/claim`, `GET/PATCH /rider/orders` |
| **Admin** | `POST /admin/login`, `GET /admin/stats`, `GET/PATCH /admin/sellers`, `GET/PATCH /admin/riders`, `GET/PATCH /admin/restaurants`, `GET /admin/customers`, `GET /admin/orders` |
| **Health** | `GET /api/health` |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **PostgreSQL** 15+
- **Flutter SDK** (Dart 3.13+ compatible)

### 1. Backend & Admin Portal Setup

Create `food-delivery-platform/.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/food_delivery?schema=public"
JWT_ACCESS_SECRET="replace-with-a-strong-secret-key"
JWT_REFRESH_SECRET="replace-with-another-strong-secret-key"
APP_URL="http://localhost:3000"
PORT=3000
```

Install dependencies, run migrations, seed data, and start the server:

```bash
cd food-delivery-platform
npm install
npx prisma generate
npx prisma migrate dev --name init
npx tsx scripts/create-admin.ts
npx tsx scripts/seed-database.ts
npm run dev
```

- **Backend API:** `http://localhost:3000`
- **Admin Portal:** `http://localhost:3000/admin/login`
- **Prisma Studio:** `npx prisma studio` (`http://localhost:5555`)

### 2. Run the Flutter Apps

Before running on an Android emulator or physical device, update `baseUrl` in each app's `lib/services/api_service.dart` (e.g., `http://10.0.2.2:3000` for Android emulator or `http://localhost:3000` for Chrome/Web).

Run each client in its own terminal:

```bash
# Customer App
cd customer_app && flutter pub get && flutter run -d chrome

# Seller App
cd seller_app && flutter pub get && flutter run -d chrome

# Rider App
cd rider_app && flutter pub get && flutter run -d chrome
```

---

## 🔐 Demo Credentials

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@fooddelivery.com` | `Admin@123456` | Created via `scripts/create-admin.ts` |
| **Customer 1** | `customer1@example.com` | `Customer@123` | Active seeded customer |
| **Customer 2** | `customer2@example.com` | `Customer@123` | Active seeded customer |
| **Seller 1** | `seller1@example.com` | `Seller@123` | Burger Palace (Approved) |
| **Seller 2** | `seller2@example.com` | `Seller@123` | Pizza Heaven (Approved) |
| **Rider 1** | `rider1@example.com` | `Rider@123` | Seeded delivery rider |
| **Rider 2** | `rider2@example.com` | `Rider@123` | Seeded delivery rider |

---

## 📚 Additional Documentation

- [Project Structure & API Notes](PROJECT_STRUCTURE.md)
- [System Report](PROJECT_REPORT.md)
- [Windows Setup Guide](WINDOWS_SETUP.md)
