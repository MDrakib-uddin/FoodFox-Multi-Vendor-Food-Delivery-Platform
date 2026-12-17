# Food Delivery Platform - Project Structure

## Overview
This is a complete food delivery platform with multiple applications:
- **Backend API**: Next.js REST API with PostgreSQL + Prisma
- **Super Admin Portal**: Next.js web interface for admin management
- **Customer App**: Flutter Android app for customers
- **Seller App**: Flutter Android app for restaurant owners
- **Rider App**: Flutter Android app for delivery riders

## Directory Structure

```
Food/
├── food-delivery-platform/    # Backend API + Super Admin Portal
│   ├── app/                   # Next.js App Router
│   │   ├── admin/            # Super Admin web pages
│   │   │   ├── page.tsx      # Admin dashboard
│   │   │   ├── sellers/      # Seller management
│   │   │   ├── riders/       # Rider management
│   │   │   └── restaurants/  # Restaurant management
│   │   ├── api/             # API endpoints
│   │   │   ├── v1/
│   │   │   │   ├── auth/     # Authentication (customer, seller, rider)
│   │   │   │   ├── orders/   # Order management
│   │   │   │   ├── restaurants/ # Restaurant listing
│   │   │   │   ├── seller/  # Seller-specific endpoints
│   │   │   │   └── rider/   # Rider-specific endpoints
│   │   │   └── health/      # Health check
│   │   └── (other pages)
│   ├── lib/                  # Shared libraries
│   │   ├── auth.ts          # Authentication & JWT
│   │   └── prisma.ts        # Prisma client
│   ├── prisma/              # Database schema
│   │   └── schema.prisma
│   └── package.json
├── customer_app/            # Flutter Customer App
├── seller_app/              # Flutter Seller App
└── rider_app/               # Flutter Rider App
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Customer registration
- `POST /api/v1/auth/login` - User login (all roles)
- `POST /api/v1/auth/seller` - Seller registration
- `POST /api/v1/auth/rider` - Rider registration
- `GET /api/v1/auth/me` - Get current user profile
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout

### Customer Endpoints
- `GET /api/v1/restaurants` - List available restaurants
- `POST /api/v1/orders` - Place an order
- `GET /api/v1/orders` - Get customer's orders

### Seller Endpoints
- `POST /api/v1/seller/restaurants` - Create restaurant
- `GET /api/v1/seller/restaurants` - Get seller's restaurant
- `POST /api/v1/seller/items` - Add menu item
- `GET /api/v1/seller/items` - Get seller's items
- `GET /api/v1/seller/orders` - Get restaurant orders
- `PATCH /api/v1/seller/orders?orderId=xxx` - Update order status

### Rider Endpoints
- `GET /api/v1/rider/available` - Get available orders for pickup
- `POST /api/v1/rider/claim` - Claim an order
- `GET /api/v1/rider/orders` - Get rider's assigned orders
- `PATCH /api/v1/rider/orders?orderId=xxx` - Update delivery status

### Admin Portal
- `GET /admin` - Admin dashboard
- `GET /admin/sellers` - Manage sellers
- `GET /admin/riders` - Manage riders
- `GET /admin/restaurants` - Manage restaurants

## Database Schema

### User Roles
- `CUSTOMER` - Can place orders
- `SELLER` - Can manage restaurant and items
- `RIDER` - Can deliver orders
- `ADMIN` - Can manage all users and restaurants

### Account Status
- `PENDING` - Awaiting approval (for sellers/riders)
- `ACTIVE` - Fully active
- `SUSPENDED` - Temporarily suspended
- `REJECTED` - Application rejected

### Order Status Flow
1. `PLACED` - Order placed by customer
2. `CONFIRMED` - Restaurant confirmed order
3. `PREPARING` - Restaurant is preparing food
4. `READY_FOR_PICKUP` - Food ready, waiting for rider
5. `PICKED_UP` - Rider picked up order
6. `DELIVERED` - Order delivered
7. `CANCELLED` - Order cancelled

## Environment Variables

Create a `.env` file in `food-delivery-platform/`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/food_delivery"
JWT_ACCESS_SECRET="your-secret-key-min-32-chars"
```

## Getting Started

### Backend API
```bash
cd food-delivery-platform
npm install
npx prisma migrate dev
npm run dev
```

The API will be available at `http://localhost:3000`

### Super Admin Portal
Navigate to `http://localhost:3000/admin` after starting the backend

### Flutter Apps
```bash
cd customer_app  # or seller_app or rider_app
flutter pub get
flutter run
```

## Authentication Flow

1. **Registration**: Users register with their role-specific endpoint
2. **Login**: All users use the same login endpoint
3. **Status Check**:
   - CUSTOMER and ADMIN must be ACTIVE to authenticate
   - SELLER and RIDER can be PENDING (waiting for approval) or ACTIVE
   - SUSPENDED and REJECTED users cannot authenticate
4. **Token Management**:
   - Access token expires in 15 minutes
   - Refresh token expires in 30 days
   - Token rotation prevents reuse of refresh tokens

## Next Steps for Flutter Apps

### Customer App
1. Implement login/registration screens
2. Restaurant listing with search/filter
3. Restaurant details with menu items
4. Shopping cart functionality
5. Order placement
6. Order tracking
7. Order history

### Seller App
1. Login/registration
2. Restaurant profile management
3. Menu item CRUD operations
4. Order management (confirm, prepare, ready for pickup)
5. Restaurant status (open/close)

### Rider App
1. Login/registration
2. View available orders
3. Claim orders
4. Update delivery status
5. Navigation integration
6. Earnings tracking

## Development Notes

- The backend uses Next.js 16 with App Router
- Database is PostgreSQL with Prisma ORM
- Authentication uses JWT with refresh tokens
- Passwords are hashed with Argon2
- All API responses follow consistent format: `{ success: boolean, message: string, data?: any }`
