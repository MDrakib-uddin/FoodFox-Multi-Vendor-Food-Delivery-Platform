# Food Delivery Platform — Project Report

## Project information

| Field | Details |
|---|---|
| Project | Food Delivery Platform (Food-Fox workspace) |
| Project type | Multi-role food ordering and delivery system |
| Report date | 5 November 2026 |
| Prepared by | [YOUR FULL NAME] |
| Student ID | [YOUR STUDENT ID] |
| Department / program | [YOUR DEPARTMENT OR PROGRAM NAME] |
| Institution | [YOUR UNIVERSITY / COLLEGE NAME] |
| Course | [COURSE NAME AND CODE] |
| Supervisor / instructor | [SUPERVISOR OR INSTRUCTOR NAME] |
| Semester / session | [YOUR SEMESTER OR ACADEMIC SESSION] |
| Submission date | [DAY MONTH YEAR] |

**How to fill this page:** Replace each `[ ... ]` value with your own information and remove the brackets. For example, `Prepared by | [YOUR FULL NAME]` becomes `Prepared by | Ayesha Rahman`. If a field does not apply to your course, remove that row. Do not copy the example name as your own. This report describes the repository as inspected; it does not treat proposal-only features or unmeasured quality targets as completed results.

## Abstract

The Food Delivery Platform is a multi-application system that connects customers, restaurant sellers, delivery riders, and administrators. It combines three Flutter client applications with a Next.js web application that provides REST API routes and an administration portal. PostgreSQL stores the shared operational data, and Prisma defines the data model and manages database access and migrations.

The system's core domain includes user accounts and roles, seller and rider profiles, restaurants, menus and items, delivery addresses, carts, orders and order items, refresh sessions, and audit records. A typical order moves from placement through restaurant preparation and rider pickup to delivery. The report explains the platform's problem domain, requirements, architecture, underlying software and database concepts, entity relationships, SQL examples, database connection procedure, security approach, testing considerations, limitations, and possible extensions. Payment processing is currently represented by cash-on-delivery fields; the schema does not by itself imply an integrated payment gateway or live location tracking.

## 1. Introduction

### 1.1 Background

Ordering food through disconnected phone calls, paper menus, and manual delivery coordination can make it difficult for customers to discover choices and for restaurants to track incoming orders. A digital platform can coordinate the main participants through a shared order record and role-specific interfaces.

### 1.2 Problem statement

The project addresses the need for a common system in which customers can browse restaurants and order food, sellers can manage restaurant information and fulfill orders, riders can take responsibility for deliveries, and administrators can oversee platform accounts and operations. Each role requires different permissions and workflow screens, while the platform needs a central, consistent data store.

### 1.3 Aim

To design and implement a role-based food ordering and delivery platform with Flutter client applications, a Next.js web/API application, and a PostgreSQL relational database.

### 1.4 Objectives

1. Provide separate customer, seller, and rider experiences.
2. Provide an administrative interface for platform oversight.
3. Manage account roles and approval statuses.
4. Store restaurants, menus, items, addresses, carts, and orders in a relational database.
5. Support order processing across customer, restaurant, and rider workflows.
6. Expose backend operations through versioned HTTP API routes.
7. Use database constraints and application validation to preserve data consistency.

## 2. Scope and stakeholders

### 2.1 Stakeholders

| Stakeholder | Main responsibility |
|---|---|
| Customer | Browse restaurants, choose items, provide a delivery address, and place or review orders |
| Seller | Maintain restaurant/menu information and process restaurant orders |
| Rider | View eligible deliveries, claim an order, and update delivery progress |
| Administrator | Review platform accounts/restaurants and inspect platform orders and statistics |
| Operator/developer | Configure, deploy, monitor, and maintain the applications and database |

### 2.2 Implemented functional scope

The inspected source implements customer registration/login, restaurant discovery, restaurant/menu views, a cart, order placement/history, and profile/logout screens; seller restaurant and menu-item management, image uploads, open/closed control, and order processing; rider available-order listing, claiming, assigned-order listing, and delivery completion; and an admin portal/API for platform statistics, account/restaurant management, customers, and orders. A shared PostgreSQL schema supports these features.

The project also includes setup/seed scripts and a database health endpoint. Proposal-only items such as a payment gateway, push notifications, ratings, and real-time GPS tracking are not implied by the database schema and are not implemented integrations in the inspected source.

## 3. Requirements

### 3.1 Functional requirements (target capabilities)

| ID | Requirement |
|---|---|
| FR-01 | A user can authenticate using an account appropriate to their role. |
| FR-02 | The platform associates each account with a role and an account status. |
| FR-03 | Customers can discover approved restaurants and their available menu items. |
| FR-04 | Customers can maintain delivery addresses and submit orders. |
| FR-05 | An order records its customer, restaurant, delivery details, item snapshots, monetary totals, payment method/status, and lifecycle status. |
| FR-06 | Sellers can maintain restaurant/menu information and process orders belonging to their restaurant. |
| FR-07 | Riders can claim eligible orders and update delivery progress. |
| FR-08 | Administrators can review and manage platform accounts/restaurants and view order/platform information. |
| FR-09 | Refresh sessions can be recorded and revoked. |
| FR-10 | Administrative actions can be represented in an audit log. |

### 3.2 Non-functional requirements

- **Security:** Authenticate users, authorize operations by role, hash passwords, and keep secrets outside source control.
- **Integrity:** Use primary/foreign keys, unique constraints, transactions for multi-record order operations, and server-side validation.
- **Maintainability:** Separate client applications, API routes, domain data models, and database schema.
- **Usability:** Provide role-focused workflows rather than one interface for all participants.
- **Portability:** Flutter supports building clients for multiple targets; actual support depends on configured and tested platform builds.
- **Availability/performance:** Production service levels, performance targets, backup policy, and measured availability are not established by this report and require deployment testing.

## 4. Theoretical foundation

### 4.1 Client-server architecture

In a client-server system, client applications present the user interface and send requests to a server, while the server applies business rules and coordinates persistent storage. Here, the Flutter apps and the administrative web interface act as clients. The Next.js application exposes backend operations, and PostgreSQL stores shared data. Centralizing business operations helps keep order and permission rules consistent across clients.

### 4.2 REST and HTTP APIs

Representational State Transfer (REST) is an architectural style commonly implemented with HTTP methods and resource-oriented URLs. `GET` is used to retrieve information, `POST` to create or initiate operations, and `PATCH` to partially update resources. JSON is a common request/response format. The project's API is versioned under `/api/v1/`; clients should send authentication credentials using the server's documented token mechanism and handle HTTP errors rather than assuming every response succeeded.

### 4.3 Relational database design and normalization

A relational database stores entities in tables and connects them using keys. A primary key uniquely identifies a row; a foreign key enforces a reference to another table. Normalization separates independently meaningful data (for example users, restaurants, and menu items) to reduce duplication and update anomalies. The project keeps order lines in `OrderItem` rather than storing a list of products in a single relational column. It also deliberately stores item name and price snapshots on an order line, and a delivery-address snapshot on an order, so historical order information can remain meaningful if catalog or address details later change.

PostgreSQL `DECIMAL(10,2)` values are appropriate for stored currency amounts because they avoid binary floating-point representation errors. Optional fields represent information that is not always available, while enum types constrain values such as account and order statuses.

### 4.4 Object-relational mapping (ORM)

An ORM maps application models to relational tables. Prisma's schema defines models, relations, scalar types, indexes, and enums; the generated Prisma Client provides typed database operations to the TypeScript application. Prisma Migrate turns schema changes into migration scripts. The ORM reduces repetitive SQL and provides parameterized query behavior for normal Prisma calls, but it does not remove the need for authorization, input validation, correct transactions, or safe handling of raw SQL.

### 4.5 Authentication, tokens, and role-based access control

Authentication establishes who is making a request. Authorization decides whether that identity may perform the requested operation. Role-based access control (RBAC) assigns permissions according to roles such as `CUSTOMER`, `SELLER`, `RIDER`, and `ADMIN`. Account status is a separate control: for example, a role may exist while the account is still pending approval.

The project uses password hashing and token-based authentication. Password hashes should be stored instead of plaintext passwords. Access tokens are short-lived credentials; refresh sessions support renewed access and can be revoked. A bearer token must be verified server-side and the requested resource must be checked against both role and ownership. JWT payloads are signed, not automatically encrypted, so confidential personal data should not be placed in them.

### 4.6 Transaction processing and order state

A customer order commonly creates an `Order` row and multiple `OrderItem` rows. These records represent one business operation and should be committed atomically: either the order and all its lines are stored, or none are. Database transactions provide this all-or-nothing property. State transitions should also be checked on the server so that only valid actors can move an order through the lifecycle.

### 4.7 Cross-platform application development and state

Flutter uses Dart and a shared UI framework to target multiple platforms from a common application codebase. Client-side state management coordinates data displayed by screens and asynchronous API results. It complements, but does not replace, server-side validation: clients are not trusted sources for prices, roles, ownership, or order totals.

## 5. System architecture and workflows

**Screenshot guide:** Save each image in a `screenshots/` folder beside this report. At each placeholder below, replace the note with the image using Markdown, for example `![Customer restaurant browsing](screenshots/01-customer-restaurant-browsing.png)`. Do not include passwords, tokens, or private personal information in screenshots.

### 5.1 Logical architecture

```text
Customer Flutter app ─┐
Seller Flutter app   ─┼─ HTTP/JSON ─> Next.js App Router
Rider Flutter app    ─┤                ├─ REST API routes (/api/v1)
Admin web interface  ─┘                ├─ Authentication/business rules
                                       └─ Prisma Client
                                              │
                                              v
                                        PostgreSQL
```

The applications are separate clients, not independently deployed microservices. The web application hosts both the API routes and the admin interface. API handlers use Prisma for database access, with endpoint-specific validation and authorization. These checks are not yet uniform across every workflow; see Section 12.

### 5.2 Main workflows

**Customer order:** authenticate → browse approved/open restaurants → inspect restaurant/menu → add items to the cart → submit an order with the current sample delivery address → view order history. The current checkout does not yet let the customer select a saved address.

> **Screenshot placeholder — Customer restaurant browsing**  
> Filename: `screenshots/01-customer-restaurant-browsing.png`  
> Capture the customer app showing the restaurant list or a restaurant's menu. Replace this note with the image here.

> **Screenshot placeholder — Customer cart and checkout**  
> Filename: `screenshots/02-customer-cart-checkout.png`  
> Capture the cart/checkout screen. Replace this note with the image here.

**Restaurant fulfillment:** seller account/restaurant is approved → seller reviews incoming orders → seller confirms/prepares the order → seller marks it ready for pickup.

> **Screenshot placeholder — Seller order management**  
> Filename: `screenshots/03-seller-order-management.png`  
> Capture the seller app showing an incoming order and its available status action. Replace this note with the image here.

**Delivery:** rider views ready-for-pickup orders → rider claims an order → rider marks an already-picked-up order delivered. The mobile UI has no pickup-confirmation action, so the complete lifecycle is not currently exposed end-to-end to the rider.

> **Screenshot placeholder — Rider available orders**  
> Filename: `screenshots/04-rider-available-orders.png`  
> Capture the rider app's available-orders screen. Replace this note with the image here.

**Administration:** administrator authenticates → reviews dashboard information → manages seller/rider/restaurant status → inspects customers and orders.

> **Screenshot placeholder — Admin dashboard**  
> Filename: `screenshots/05-admin-dashboard.png`  
> Capture the admin dashboard after signing in. Replace this note with the image here.

### 5.3 Order lifecycle

The schema defines the following order states:

`PLACED → CONFIRMED → PREPARING → READY_FOR_PICKUP → PICKED_UP → DELIVERED`

`CANCELLED` is an additional terminal status. The exact allowed transitions, cancellation rules, and actor permissions must be enforced by server logic; the enum alone only restricts the set of stored labels.

### 5.4 API route groups

| Route group | Purpose |
|---|---|
| `/api/v1/auth/*` | Customer registration/login, seller/rider registration, profile lookup, refresh, and logout |
| `/api/v1/admin/login` | Administrator login |
| `/api/v1/restaurants` | Public restaurant discovery |
| `/api/v1/orders` | Customer order creation and history |
| `/api/v1/seller/*` | Seller restaurant, item, order, and upload operations |
| `/api/v1/rider/*` | Available orders, order claims, and assigned-order operations |
| `/api/v1/admin/*` | Dashboard statistics and seller, rider, restaurant, customer, and order management |
| `/api/health` | Application/database health check |

### 5.5 Mobile application implementation

- **Customer app:** registration/login; restaurant list and details; cart; order list; profile/logout. Shared state uses Provider; the cart uses a `CartProvider`. Checkout currently submits a sample address.
- **Seller app:** restaurant profile creation/editing/deletion and open/closed control; menu-item add/edit/delete; image upload; incoming-order status actions; profile/logout.
- **Rider app:** available-order list, claim action, assigned-order list, delivery completion, and profile/logout.
- **Shared client pattern:** each app has API/model/provider/screen layers, uses HTTP/JSON for the backend, and persists authentication tokens with SharedPreferences. The configured API host is Android-emulator-specific (`10.0.2.2`).

The mobile order lists load on screen entry and offer manual refresh; the inspected screens do not implement automatic live updates. Account and authorization behavior remains a server responsibility even when a client hides a control.

## 6. Technology stack

| Layer | Technology evidenced in project configuration |
|---|---|
| Customer, seller, rider clients | Flutter / Dart |
| Admin interface and backend | Next.js App Router, React, TypeScript |
| API data format | HTTP and JSON |
| Database | PostgreSQL |
| Data access and migrations | Prisma ORM / Prisma Migrate |
| Input validation | Zod dependency in backend |
| Password hashing | Argon2 dependency in backend |
| Token support | JOSE/JWT dependency in backend |
| Client state/networking | Provider (`ChangeNotifier`), HTTP/JSON, and SharedPreferences token storage in the Flutter apps |

## 7. Database design

The authoritative schema is [`food-delivery-platform/prisma/schema.prisma`](food-delivery-platform/prisma/schema.prisma). The project uses PostgreSQL, Prisma models, foreign keys, unique constraints, and indexes. Prisma model names become quoted PostgreSQL table names (for example, `"User"` and `"Order"`) unless a mapping is added.

> **Screenshot placeholder — Database tables in Prisma Studio**  
> Filename: `screenshots/06-database-prisma-studio.png`  
> Capture Prisma Studio showing representative tables/relations (for example, Restaurant and Order). Replace this note with the image here.

### 7.1 Entity dictionary

| Table / model | Purpose and key relationships |
|---|---|
| `User` | Shared identity, unique email/optional phone, role and account status. Owns addresses, carts, sessions, customer orders, and optionally a seller/rider profile. |
| `Seller` | Business profile linked one-to-one to `User`; may own one restaurant. |
| `Rider` | Rider profile linked one-to-one to `User`. |
| `Restaurant` | Restaurant linked one-to-one to `Seller`; owns menus, items, and orders. |
| `Menu` | A restaurant's menu/category grouping; contains items. |
| `Item` | Restaurant menu product with decimal price and availability; may be assigned to a menu. |
| `Address` | Customer delivery address; may be referenced by orders. |
| `Cart` | User-owned cart with active/checked-out status; contains cart items. |
| `CartItem` | Join/line table relating a cart to an item with quantity; unique per cart/item pair. |
| `Order` | Order header with customer, restaurant, optional rider/address, status, totals, and delivery-address JSON snapshot. |
| `OrderItem` | Order line with item reference and name/price/quantity/line-total snapshots. |
| `RefreshSession` | Hashed refresh-token record with expiry and revocation metadata. |
| `AuditLog` | Records an optional actor, action, entity reference, metadata, and timestamp. |

### 7.2 Relationships and integrity

- `User` has many `Address`, `Cart`, and customer `Order` records.
- `User` has zero or one `Seller` profile and zero or one `Rider` profile.
- `Seller` has zero or one `Restaurant`; a restaurant has many menus, items, and orders.
- `Menu` has many items; an `Item` belongs to a restaurant and can optionally belong to a menu.
- `Cart` has many `CartItem` rows; each row references an item and is unique by `(cartId, itemId)`.
- `Order` belongs to a customer and restaurant, and can optionally reference a rider and saved address. It has many order items.
- Refresh sessions belong to users; audit records can reference an actor.
- Deletion cascades are defined for selected dependent records (for example a user's seller profile, restaurant menus/items, and cart lines). Historical-order deletion behavior should be reviewed before production use.

### 7.3 Enums

| Enum | Values |
|---|---|
| `UserRole` | `CUSTOMER`, `SELLER`, `RIDER`, `ADMIN` |
| `AccountStatus` | `PENDING`, `ACTIVE`, `SUSPENDED`, `REJECTED` |
| `RestaurantStatus` | `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED` |
| `ItemStatus` | `AVAILABLE`, `UNAVAILABLE` |
| `OrderStatus` | `PLACED`, `CONFIRMED`, `PREPARING`, `READY_FOR_PICKUP`, `PICKED_UP`, `DELIVERED`, `CANCELLED` |
| `PaymentMethod` | `COD` |
| `PaymentStatus` | `PENDING`, `PAID`, `FAILED`, `REFUNDED` |
| `CartStatus` | `ACTIVE`, `CHECKED_OUT` |

### 7.4 Representative SQL table definitions

The Prisma schema is the source of truth and migrations should be used to create the full database. The following PostgreSQL subset is executable on a new database and illustrates the main relational design; it omits other models and indexes. Prisma's `cuid()` IDs and `orderNumber` are generated by the application client, and `updatedAt` is maintained by Prisma, so direct SQL inserts must supply those values.

```sql
CREATE TYPE "UserRole" AS ENUM ('CUSTOMER', 'SELLER', 'RIDER', 'ADMIN');
CREATE TYPE "AccountStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED');
CREATE TYPE "RestaurantStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');
CREATE TYPE "OrderStatus" AS ENUM (
  'PLACED', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP',
  'PICKED_UP', 'DELIVERED', 'CANCELLED'
);
CREATE TYPE "PaymentMethod" AS ENUM ('COD');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');

CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT UNIQUE,
  "photoUrl" TEXT,
  "role" "UserRole" NOT NULL DEFAULT 'CUSTOMER',
  "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
  "emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Seller" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id") ON DELETE CASCADE,
  "businessName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "status" "AccountStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Restaurant" (
  "id" TEXT PRIMARY KEY,
  "sellerId" TEXT NOT NULL UNIQUE REFERENCES "Seller"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "imageUrl" TEXT,
  "address" TEXT NOT NULL,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "status" "RestaurantStatus" NOT NULL DEFAULT 'PENDING',
  "isOpen" BOOLEAN NOT NULL DEFAULT FALSE,
  "deliveryFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "minimumOrder" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Address" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "label" TEXT NOT NULL DEFAULT 'Home',
  "recipient" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "addressLine" TEXT NOT NULL,
  "area" TEXT,
  "city" TEXT NOT NULL,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "isDefault" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Order" (
  "id" TEXT PRIMARY KEY,
  "orderNumber" TEXT NOT NULL UNIQUE,
  "customerId" TEXT NOT NULL REFERENCES "User"("id"),
  "restaurantId" TEXT NOT NULL REFERENCES "Restaurant"("id"),
  "riderId" TEXT REFERENCES "User"("id"),
  "addressId" TEXT REFERENCES "Address"("id"),
  "status" "OrderStatus" NOT NULL DEFAULT 'PLACED',
  "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'COD',
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "subtotal" DECIMAL(10,2) NOT NULL,
  "deliveryFee" DECIMAL(10,2) NOT NULL,
  "total" DECIMAL(10,2) NOT NULL,
  "deliveryAddress" JSONB NOT NULL,
  "notes" TEXT,
  "placedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deliveredAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
```

This subset intentionally omits the remaining tables, indexes, and constraints to avoid maintaining a second divergent schema. Use the complete Prisma schema and checked-in migration for the exact database definition.

### 7.5 Example SQL queries

The examples use PostgreSQL identifiers as generated from the Prisma model names.

**List approved, open restaurants:**

```sql
SELECT r."id", r."name", r."address", r."deliveryFee", r."minimumOrder"
FROM "Restaurant" AS r
WHERE r."status" = 'APPROVED'
  AND r."isOpen" = TRUE
ORDER BY r."name";
```

**List available items at a restaurant:**

```sql
SELECT i."id", i."name", i."description", i."price", m."name" AS "menuName"
FROM "Item" AS i
LEFT JOIN "Menu" AS m ON m."id" = i."menuId"
WHERE i."restaurantId" = $1
  AND i."status" = 'AVAILABLE'
ORDER BY m."sortOrder", i."name";
```

**Show a customer's order history with restaurant name:**

```sql
SELECT o."orderNumber", o."status", o."subtotal", o."deliveryFee",
       o."total", o."placedAt", r."name" AS "restaurantName"
FROM "Order" AS o
JOIN "Restaurant" AS r ON r."id" = o."restaurantId"
WHERE o."customerId" = $1
ORDER BY o."placedAt" DESC;
```

**Show lines for one order:**

```sql
SELECT oi."itemName", oi."unitPrice", oi."quantity", oi."lineTotal"
FROM "OrderItem" AS oi
WHERE oi."orderId" = $1
ORDER BY oi."createdAt";
```

**Count orders by status for an administrative summary:**

```sql
SELECT o."status", COUNT(*) AS "orderCount"
FROM "Order" AS o
GROUP BY o."status"
ORDER BY o."status";
```

The `$1` notation in these examples represents a bound parameter in a prepared PostgreSQL statement. In application code, use Prisma's parameterized query methods rather than building SQL by concatenating user-provided values. Order creation should also use a database transaction for the order header and all order lines.

## 8. Database connection and setup

### 8.1 Create a local PostgreSQL database

Create a database in PostgreSQL (for example, using `psql`):

```sql
CREATE DATABASE food_delivery;
```

Create `food-delivery-platform/.env` locally and set a connection string. The `.env` file belongs inside the backend folder, alongside its `package.json`. Replace the values as follows:

| Placeholder / setting | What to put there |
|---|---|
| `<DB_USER>` | The PostgreSQL role/user you created. A local installation often uses `postgres`. |
| `<URL_ENCODED_PASSWORD>` | The password for that PostgreSQL user. URL-encode special characters such as `@`, `:`, `/`, or `#`. |
| `localhost` | Keep this when PostgreSQL runs on the same computer as the backend; otherwise use the database host provided by your database service. |
| `5432` | Keep this if PostgreSQL uses its default port; otherwise use your configured port. |
| `food_delivery` | The database name created in Step 8.1. |
| `<random-secret-at-least-32-characters>` | A private random secret of at least 32 characters for signing access tokens. Generate one with the command below. |

Example for a local PostgreSQL install (replace `YOUR_POSTGRES_PASSWORD` with your own password; this is only an example and must not be committed):

```dotenv
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/food_delivery?schema=public"
JWT_ACCESS_SECRET="PASTE_YOUR_64_CHARACTER_RANDOM_HEX_SECRET_HERE"
APP_URL="http://localhost:3000"
PORT=3000
```

To generate a 64-character hexadecimal access-token secret in PowerShell, run:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the printed value into `JWT_ACCESS_SECRET`. The backend uses this variable for access JWTs; refresh tokens are generated randomly and stored as hashes, so no `JWT_REFRESH_SECRET` variable is needed. If a database password contains reserved URL characters, URL-encode it before putting it in `DATABASE_URL`. Production credentials should be supplied through the hosting platform's secret manager and the database connection should use TLS as required by the provider. Never share or commit your actual `.env` file.

### 8.2 Generate the client and apply migrations

Run commands from the `food-delivery-platform` directory:

```powershell
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

Prisma reads `DATABASE_URL`, connects to PostgreSQL, applies migrations from `prisma/migrations`, and generates the typed client. Use `npx prisma studio` for local database inspection. Do not run destructive reset commands against a database containing data that must be preserved.

### 8.3 Application connection pattern

The backend's shared Prisma client is in `food-delivery-platform/lib/prisma.ts`. Route handlers import that client and use model operations such as `prisma.user.findUnique(...)` or `prisma.order.findMany(...)`. Flutter clients do **not** connect directly to PostgreSQL: they call the backend HTTP API. This keeps database credentials off client devices and centralizes validation and authorization.

Representative Prisma query shape:

```ts
const restaurants = await prisma.restaurant.findMany({
  where: { status: "APPROVED", isOpen: true },
  orderBy: { name: "asc" },
});
```

The real route handler must additionally verify the request, validate its input, enforce ownership/role rules, and return the project's API response format.

### 8.4 Client-to-API connection

The three Flutter API services currently use `http://10.0.2.2:3000`, which is the Android-emulator host alias for a backend running on the development computer. A physical phone, browser, or deployed app needs a reachable environment-specific base URL. The Flutter clients persist access/refresh tokens using SharedPreferences and send HTTP/JSON requests to the versioned API; the clients do not receive the PostgreSQL URL or connect to the database directly.

## 9. Security and privacy considerations

- Store Argon2 password hashes, never plaintext passwords.
- Keep database URLs and JWT secrets in environment configuration; rotate compromised secrets.
- Validate request bodies and query parameters on the server.
- Enforce role, account status, and resource ownership for every protected operation.
- Protect refresh sessions using hashed token storage, expiration, and revocation.
- The backend issues HS256 access JWTs with a 15-minute lifetime and random refresh tokens with a 30-day lifetime; refresh token hashes are persisted and rotated. Authentication reloads the account role/status from the database.
- Flutter clients persist tokens in SharedPreferences. Prefer platform secure storage for production mobile releases and ensure logout/refresh failure clears credentials.
- Use TLS for production API and database connections.
- Avoid logging passwords, bearer tokens, refresh tokens, and unnecessary personal data.
- Restrict access to uploaded files and validate their type and size.
- Back up the database and establish retention/deletion rules for personal and audit data.
- Treat authorization, CORS, rate limiting, secret management, and operational monitoring as deployment requirements; the existence of dependencies or schema fields alone does not demonstrate that they are fully configured.

## 10. Testing and evaluation

Testing should cover unit-level business rules, API validation and authorization, database constraints/transactions, and end-to-end workflows across all roles. Suggested acceptance scenarios:

| Test | Expected result |
|---|---|
| Customer signs in with valid credentials | Authenticated customer session is returned; password hash is not exposed |
| Unapproved restaurant is requested in public browsing | Restaurant is not presented as an approved option |
| Customer submits an order with an unavailable item | Request is rejected without creating a partial order |
| Seller attempts to update another seller's order | Request is denied |
| Two riders attempt to claim the same available order | At most one claim succeeds |
| Rider attempts an invalid status transition | Request is rejected |
| Admin changes an approval status | New status is persisted and the action is auditable where implemented |
| Database connection is unavailable | The backend reports an operational failure rather than a success-shaped response |

Some scenarios above describe desired behavior that the inspected implementation does not currently enforce; they are included as test gaps, not reported as passing tests. In particular, order placement does not currently filter unavailable items, enforce minimum order value, or guarantee a transactional all-or-nothing order write; seller/rider status handlers need transition checks; rider claims need an atomic conditional update; and saved-address selection is not exposed by customer checkout. No measured performance, availability, usability, or security-audit results are claimed in this report. Record test environment, test data, command, and pass/fail evidence when the test suite or manual acceptance tests are run.

## 11. Deployment and operation

For local development, run PostgreSQL and the Next.js backend, then run each Flutter application in its own terminal. Ensure each client uses a reachable API base URL: `localhost` on a development computer is not automatically reachable from a physical phone or a separately hosted client. Configure platform-specific URLs and CORS as needed.

For production, deploy the web/API server and PostgreSQL separately or on a managed platform; configure secrets and TLS; apply reviewed migrations as a release step; build and distribute the Flutter apps; configure persistent and access-controlled image storage; and establish backups, monitoring, log retention, and recovery procedures. Development credentials and seed accounts must not be used in production.

## 12. Limitations and future work

### 12.1 Current boundaries

- The schema enumerates `COD` as the available payment method; an external payment gateway is not represented as an implemented integration.
- A delivery address includes optional coordinates, but those fields do not provide live rider tracking.
- Order states exist in the database, but real-time push delivery or WebSocket updates require additional infrastructure.
- Ratings, reviews, loyalty, chat, and advanced analytics require additional models and workflows.
- The customer checkout currently submits a hard-coded sample address rather than letting the customer choose a saved address; no payment-selection flow is present.
- Order lists load when screens open and can be manually refreshed; the inspected mobile screens do not provide live status updates, GPS/map tracking, or delivery notifications.
- The rider interface exposes claiming and marking a picked-up order delivered, but does not expose a pickup-confirmation action.
- The customer cart does not block mixing items from different restaurants; clearing its items does not reset its restaurant ID.
- Customer access/refresh tokens are stored in SharedPreferences. The inspected authentication provider does not perform an automatic token-refresh flow.
- The backend order-creation handler does not enforce the restaurant's `minimumOrder` or filter out unavailable items. Seller/rider handlers do not consistently enforce allowed current-to-next status transitions; rider claims are vulnerable to a concurrent-claim race.
- The refresh endpoint requires an active account while the shared authentication helper permits pending sellers/riders to authenticate. Admin approval updates to profile and user status are not always atomic.
- Public restaurant responses include the seller user relation; API CORS allows all origins. These choices should be tightened and reviewed before production.
- Seller uploads are written to the server's `public/uploads` directory, which is not durable shared storage for horizontally scaled or ephemeral production deployments.
- Production readiness requires verified deployment controls, migration/backup procedures, and end-to-end testing.

### 12.2 Recommended extensions

1. Add payment-provider integration with verified payment webhooks and idempotent transactions.
2. Add push notifications and live delivery tracking with explicit user consent.
3. Add review/moderation, refund, cancellation, and support workflows.
4. Add database transaction and concurrency tests for order placement and rider assignment.
5. Add pagination, rate limiting, observability, backup/restore drills, and deployment documentation.
6. Add reporting for sellers and riders based on clearly defined, auditable metrics.

## 13. Conclusion

Food Delivery Platform is structured as a shared backend and relational database serving distinct customer, seller, rider, and administrator clients. Its data model captures the essential entities for restaurant discovery, cart and order records, delivery assignment, authentication sessions, and administrative auditing. PostgreSQL constraints and Prisma migrations provide a clear foundation for maintaining the schema, while the role-oriented clients and API routes separate the platform's user workflows.

The system is a foundation rather than a claim of complete production operation. Payment, live tracking, notification, deployment, and testing capabilities must be assessed against the actual configured environment. The documented connection procedure, data model, and SQL examples provide a starting point for running and extending the project safely.

## References

1. Project documentation: [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) and [README.md](README.md).
2. Database design: [Prisma schema](food-delivery-platform/prisma/schema.prisma) and [initial migration](food-delivery-platform/prisma/migrations/20261024071748_init/migration.sql).
3. Backend authentication: [auth helpers](food-delivery-platform/lib/auth.ts) and versioned API handlers under `food-delivery-platform/app/api/v1/`.
4. PostgreSQL Documentation, *PostgreSQL: The World's Most Advanced Open Source Relational Database* — <https://www.postgresql.org/docs/>.
5. Prisma Documentation, *Prisma ORM* — <https://www.prisma.io/docs/orm>.
6. Next.js Documentation, *App Router* — <https://nextjs.org/docs/app>.
7. Flutter Documentation — <https://docs.flutter.dev/>.
8. IETF, RFC 7519, *JSON Web Token (JWT)* — <https://www.rfc-editor.org/rfc/rfc7519>.
9. OWASP, *Password Storage Cheat Sheet* — <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>.
