# Windows Setup Guide - Food Delivery Platform

এই guide টি Windows এ Food Delivery Platform setup করার জন্য।

## প্রয়োজনীয় Software (Prerequisites)

### 1. Node.js (LTS Version)
- Download: https://nodejs.org/
- Version: 18.x বা উচ্চতর
- Verify: টার্মিনালে রান করুন: `node --version`

### 2. Flutter SDK
- Download: https://flutter.dev/docs/get-started/install/windows
- Version: 3.x বা উচ্চতর
- Verify: টার্মিনালে রান করুন: `flutter --version`
- Setup এর পর environment variable এ add করুন:
  - `flutter\bin` path যোগ করুন

### 3. Git
- Download: https://git-scm.com/download/win
- Version: 2.x বা উচ্চতর
- Verify: টার্মিনালে রান করুন: `git --version`

### 4. PostgreSQL
- Download: https://www.postgresql.org/download/windows/
- Version: 15 বা উচ্চতর
- Setup এর সময় password সেট করুন (default: postgres)
- Port: 5432 (default)
- Verify: টার্মিনালে রান করুন: `psql --version`

### 5. Visual Studio Code (Optional)
- Download: https://code.visualstudio.com/
- Extensions:
  - Flutter
  - Dart
  - ESLint
  - Prettier

---

## Project Setup Steps

### Step 1: Project Clone করা

```bash
# Git ব্যবহার করে clone করুন
git clone <your-repo-url> Food
cd Food
```

অথবা যদি আপনার কাছে এখনো folder আছে, তাহলে সরাসরি folder এ যান।

---

### Step 2: Backend Setup (Next.js)

#### 2.1. Dependencies Install করা

```bash
cd food-delivery-platform
npm install
```

#### 2.2. Environment Variables Setup

`.env` file তৈরি করুন অথবা existing `.env` file edit করুন:

```env
# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/food_delivery?schema=public"

# JWT Secret (generate a random string)
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"

# Server Port
PORT=3000
```

**Note:** `YOUR_PASSWORD` এর জায়গায় আপনার PostgreSQL password দিন।

#### 2.3. PostgreSQL Database Setup

```bash
# PostgreSQL command line এ যান
psql -U postgres

# Database তৈরি করুন
CREATE DATABASE food_delivery;

# Exit করুন
\q
```

#### 2.4. Prisma Setup এবং Migration

```bash
# Prisma client generate করুন
npx prisma generate

# Database migrate করুন
npx prisma migrate dev --name init

# অথবা যদি এখনো কোনো migration নেই
npx prisma db push
```

#### 2.5. Seed Data (Admin User)

```bash
# Seed script রান করুন
node scripts/create-admin.ts
```

এটি একটি admin user তৈরি করবে:
- Email: `admin@fooddelivery.com`
- Password: `Admin@123456`

#### 2.6. Backend Server Start করা

```bash
npm run dev
```

Server রান হবে: `http://localhost:3000`

---

### Step 3: Flutter Apps Setup

#### 3.1. Flutter Doctor Check

```bash
flutter doctor
```

সব green check mark থাকলে ভালো। যদি কোনো issue থাকে, তাহলে fix করুন।

#### 3.2. Chrome Setup (Flutter Web)

Flutter Web এর জন্য Chrome browser required:
- Chrome install থাকলে ভালো
- Flutter doctor এ Chrome দেখালে OK

#### 3.3. Customer App Setup

```bash
cd customer_app
flutter pub get
flutter run -d chrome
```

App রান হবে Chrome এ: `http://localhost:XXXXX`

#### 3.4. Seller App Setup

```bash
cd seller_app
flutter pub get
flutter run -d chrome
```

App রান হবে Chrome এ: `http://localhost:XXXXX`

#### 3.5. Rider App Setup

```bash
cd rider_app
flutter pub get
flutter run -d chrome
```

App রান হবে Chrome এ: `http://localhost:XXXXX`

---

### Step 4: Admin Panel Access

Backend server রান করার পর:

1. Browser এ যান: `http://localhost:3000/admin/login`
2. Login করুন:
   - Email: `admin@fooddelivery.com`
   - Password: `Admin@123456`

---

## Running All Applications Together

### Terminal 1: Backend
```bash
cd food-delivery-platform
npm run dev
```

### Terminal 2: Customer App
```bash
cd customer_app
flutter run -d chrome
```

### Terminal 3: Seller App
```bash
cd seller_app
flutter run -d chrome
```

### Terminal 4: Rider App
```bash
cd rider_app
flutter run -d chrome
```

---

## Common Issues এবং Solutions

### Issue 1: PostgreSQL Connection Failed

**Solution:**
- PostgreSQL service running আছে কিনা check করুন
- Windows Services এ PostgreSQL service start করুন
- `.env` file এ password এবং port correct কিনা check করুন

### Issue 2: Flutter Chrome Not Found

**Solution:**
```bash
flutter config --enable-web
flutter devices
```
Chrome দেখালে OK, না হলে Chrome install করুন।

### Issue 3: Port Already in Use

**Solution:**
```bash
# Port 3000 এর process kill করুন
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue 4: npm install Failed

**Solution:**
```bash
# Cache clear করুন
npm cache clean --force
# আবার install করুন
npm install
```

### Issue 5: Prisma Migration Failed

**Solution:**
```bash
# Database reset করুন
npx prisma migrate reset
# অথবা manual db push
npx prisma db push
```

---

## API Base URL Configuration

সব Flutter apps এ `lib/services/api_service.dart` এ base URL check করুন:

```dart
// Windows localhost এর জন্য
static const String _baseUrl = 'http://localhost:3000';
```

যদি এটি `http://10.0.2.2:3000` থাকে (Android emulator এর জন্য), তাহলে `http://localhost:3000` এ change করুন।

---

## Firewall Configuration

Windows Firewall এর জন্য:

1. Windows Defender Firewall এ যান
2. Allow an app through Windows Defender Firewall
3. Node.js এবং Flutter allow করুন
4. Port 3000, 5432 allow করুন

---

## Production Build

### Backend Build
```bash
cd food-delivery-platform
npm run build
npm start
```

### Flutter Web Build
```bash
cd customer_app
flutter build web
```

Build files: `build/web` folder এ থাকবে। এটি যেকোনো web server এ host করতে পারবেন।

---

## Project Structure

```
Food/
├── food-delivery-platform/    # Next.js Backend
│   ├── app/                    # Next.js App Router
│   ├── prisma/                 # Database Schema
│   ├── public/                 # Static Files
│   └── scripts/                # Utility Scripts
├── customer_app/               # Flutter Customer App
│   ├── lib/
│   │   ├── screens/
│   │   ├── models/
│   │   ├── providers/
│   │   └── services/
│   └── pubspec.yaml
├── seller_app/                 # Flutter Seller App
│   └── (same structure)
├── rider_app/                  # Flutter Rider App
│   └── (same structure)
└── PROJECT_PROPOSAL.tex        # Project Proposal
```

---

## Database Schema Visualization

যদি আপনি database এর GUI দেখতে চান:

```bash
cd food-delivery-platform
npx prisma studio
```

Browser এ খুলবে: `http://localhost:5555`

---

## Support

যদি কোনো issue আসে:

1. Check terminal logs
2. Check browser console (F12)
3. Check PostgreSQL logs
4. Verify all prerequisites are installed

---

## Next Steps

1. সব applications রান করুন
2. Admin panel এ login করুন
3. Seller এবং Rider register করুন
4. Admin panel এ approve করুন
5. Orders test করুন

---

**Happy Coding! 🚀**
